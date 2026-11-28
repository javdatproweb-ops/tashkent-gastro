import { useState, type FormEvent } from 'react';
import { MessageSquarePlus, Star } from 'lucide-react';
import type { ReviewItem } from '../../types/gastro';

interface ReviewsSectionProps {
  placeId: string;
  reviews: ReviewItem[];
  onAddReview: (placeId: string, review: ReviewItem) => void;
}

export function ReviewsSection({ placeId, reviews, onAddReview }: ReviewsSectionProps) {
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState(5);
  const [orderedDishes, setOrderedDishes] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim()) return;
    onAddReview(placeId, {
      id: `user-rev-${Date.now()}`,
      author: author.trim(),
      rating,
      date: new Date().toISOString().slice(0, 10),
      comment: comment.trim(),
      orderedDishes: orderedDishes.trim() || undefined,
    });
    setAuthor('');
    setOrderedDishes('');
    setComment('');
  };

  return (
    <section className="space-y-5" data-testid="reviews-section">
      <h2 className="font-display font-bold text-xl sm:text-2xl">
        Отзывы посетителей ({reviews.length})
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Список отзывов */}
        <div className="lg:col-span-7 space-y-3">
          {reviews.length === 0 ? (
            <div
              className="rounded-2xl border p-6 text-xs opacity-75"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              Пока нет текстовых отзывов — поделитесь своими впечатлениями первым!
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border p-4 space-y-2"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm">{rev.author}</span>
                  <div className="flex items-center gap-1 text-xs font-bold text-amber-500 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <span>{rev.rating}.0</span>
                    <span className="opacity-50 font-normal ml-1">{rev.date}</span>
                  </div>
                </div>
                <p className="text-xs leading-relaxed opacity-90">{rev.comment}</p>
                {rev.orderedDishes && (
                  <p className="text-[11px] font-medium text-orange-600 dark:text-orange-400">
                    Заказывали: {rev.orderedDishes}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Форма добавления нового отзыва */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-2xl border p-5 space-y-3 h-fit text-xs"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-2">
            <MessageSquarePlus className="w-4 h-4 text-orange-600" />
            <h3 className="font-display font-bold text-base">Оставить отзыв</h3>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="opacity-75 mr-1">Ваша оценка:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-0.5 cursor-pointer"
              >
                <Star
                  className={`w-4 h-4 ${
                    star <= rating ? 'fill-amber-500 text-amber-500' : 'opacity-30'
                  }`}
                />
              </button>
            ))}
          </div>

          <input
            type="text"
            required
            data-testid="review-author-input"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Ваше имя"
            className="w-full px-3 py-2 rounded-xl border outline-none"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          />

          <input
            type="text"
            value={orderedDishes}
            onChange={(e) => setOrderedDishes(e.target.value)}
            placeholder="Что пробовали из меню? (необязательно)"
            className="w-full px-3 py-2 rounded-xl border outline-none"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          />

          <textarea
            rows={3}
            required
            data-testid="review-comment-input"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Расскажите о кухне, порциях и атмосфере..."
            className="w-full px-3 py-2 rounded-xl border outline-none resize-none"
            style={{
              backgroundColor: 'var(--bg-muted)',
              borderColor: 'var(--border-subtle)',
            }}
          />

          <button
            type="submit"
            data-testid="review-submit-btn"
            className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold transition-colors cursor-pointer"
          >
            Опубликовать отзыв
          </button>
        </form>
      </div>
    </section>
  );
}
