import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Heart } from 'lucide-react';
import { useGastro } from '../context/GastroContext';
import { PlaceCard } from '../components/catalog/PlaceCard';
import { TashkentMap } from '../components/map/TashkentMap';

export function FavoritesPage() {
  const { places, favoriteIds, toggleFavorite, theme } = useGastro();
  const [hoveredPlaceId, setHoveredPlaceId] = useState<string | null>(null);

  const favoritePlaces = places.filter((p) => favoriteIds.includes(p.id));

  return (
    <div className="max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ко всем заведениям Ташкента</span>
          </Link>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight">
            Избранные кафе и рестораны ({favoritePlaces.length})
          </h1>
        </div>
      </div>

      {favoritePlaces.length === 0 ? (
        <div
          className="rounded-2xl border p-12 text-center space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="w-12 h-12 rounded-2xl bg-orange-600/10 text-orange-600 flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6" />
          </div>
          <h2 className="font-display font-bold text-lg">Список избранного пока пуст</h2>
          <p className="text-sm opacity-75 max-w-md mx-auto">
            Нажимайте на сердечко в карточке любого кафе, кофейни или центра плова Ташкента, чтобы сохранить любимые места и видеть их на отдельной карте.
          </p>
          <Link
            to="/"
            className="inline-block px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold"
          >
            Перейти в каталог Ташкента
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
            {favoritePlaces.map((place) => (
              <PlaceCard
                key={place.id}
                place={place}
                isFavorite={true}
                onToggleFavorite={toggleFavorite}
                onHoverChange={setHoveredPlaceId}
              />
            ))}
          </div>
          <div
            className="lg:col-span-5 h-[520px] rounded-2xl overflow-hidden border"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <TashkentMap
              places={favoritePlaces}
              theme={theme}
              hoveredPlaceId={hoveredPlaceId}
              flyToTarget={null}
            />
          </div>
        </div>
      )}
    </div>
  );
}
