import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { Crosshair, ExternalLink, Maximize2, Navigation, Star, X } from 'lucide-react';
import type { Place } from '../../types/gastro';
import { TASHKENT_CENTER } from '../../data/districts';
import { buildRouteLinks, formatShortUzs, formatUzs } from '../../utils/format';

interface TashkentMapProps {
  places: Place[];
  theme: 'light' | 'dark';
  hoveredPlaceId: string | null;
  flyToTarget: { lat: number; lng: number; zoom: number } | null;
}

interface ClusterBucket {
  id: string;
  lat: number;
  lng: number;
  items: Place[];
}

const LIGHT_TILES = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
const DARK_TILES = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

export function TashkentMap({
  places,
  theme,
  hoveredPlaceId,
  flyToTarget,
}: TashkentMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const [zoom, setZoom] = useState<number>(12);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [geoStatus, setGeoStatus] = useState<string>('');

  // Инициализация живой карты Ташкента
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [TASHKENT_CENTER.lat, TASHKENT_CENTER.lng],
      zoom: 12,
      zoomControl: false,
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const tileLayer = L.tileLayer(theme === 'dark' ? DARK_TILES : LIGHT_TILES, {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);

    map.on('zoomend', () => {
      setZoom(map.getZoom());
    });

    mapRef.current = map;
    tileLayerRef.current = tileLayer;
    markersLayerRef.current = markersGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markersLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Переключение светлых / вечерних тайлов при смене темы
  useEffect(() => {
    if (!tileLayerRef.current) return;
    tileLayerRef.current.setUrl(theme === 'dark' ? DARK_TILES : LIGHT_TILES);
  }, [theme]);

  // Плавный перелёт к выбранному району или заведению
  useEffect(() => {
    if (!mapRef.current || !flyToTarget) return;
    mapRef.current.flyTo([flyToTarget.lat, flyToTarget.lng], flyToTarget.zoom, {
      duration: 0.75,
    });
  }, [flyToTarget]);

  // Умная сеточная кластеризация на обзорных масштабах Ташкента
  const clustersOrPins = useMemo(() => {
    if (zoom >= 14 || places.length <= 36) {
      return places.map<ClusterBucket>((p) => ({
        id: p.id,
        lat: p.coordinates.lat,
        lng: p.coordinates.lng,
        items: [p],
      }));
    }

    const step = zoom <= 11 ? 0.045 : zoom === 12 ? 0.025 : 0.014;
    const buckets = new Map<string, Place[]>();

    for (const p of places) {
      // Если карточка подсвечена курсором, показываем её отдельным пином
      if (p.id === hoveredPlaceId) {
        buckets.set(`hover-${p.id}`, [p]);
        continue;
      }
      const gx = Math.floor(p.coordinates.lat / step);
      const gy = Math.floor(p.coordinates.lng / step);
      const key = `${gx}:${gy}`;
      const arr = buckets.get(key) ?? [];
      arr.push(p);
      buckets.set(key, arr);
    }

    const result: ClusterBucket[] = [];
    for (const [key, items] of buckets.entries()) {
      const avgLat = items.reduce((sum, it) => sum + it.coordinates.lat, 0) / items.length;
      const avgLng = items.reduce((sum, it) => sum + it.coordinates.lng, 0) / items.length;
      result.push({ id: key, lat: avgLat, lng: avgLng, items });
    }
    return result;
  }, [places, zoom, hoveredPlaceId]);

  // Отрисовка пинов-капсул и кластеров
  useEffect(() => {
    const group = markersLayerRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();

    for (const bucket of clustersOrPins) {
      if (bucket.items.length === 1) {
        const place = bucket.items[0];
        const isActive = place.id === hoveredPlaceId || selectedPlace?.id === place.id;
        const icon = L.divIcon({
          className: 'tashkent-pin-wrapper',
          html: `<div class="tashkent-pin-capsule ${isActive ? 'is-active' : ''}" data-pin-slug="${place.slug}">
            <span>★ ${place.rating.toFixed(1)}</span>
            <span style="opacity:0.55">·</span>
            <span>${formatShortUzs(place.averageCheckUzs)}</span>
          </div>`,
          iconSize: [86, 30],
          iconAnchor: [43, 15],
        });

        const marker = L.marker([place.coordinates.lat, place.coordinates.lng], {
          icon,
          zIndexOffset: isActive ? 900 : 0,
        });

        marker.on('click', () => {
          setSelectedPlace(place);
          map.flyTo([place.coordinates.lat, place.coordinates.lng], Math.max(map.getZoom(), 15), {
            duration: 0.5,
          });
        });

        marker.addTo(group);
      } else {
        const count = bucket.items.length;
        const icon = L.divIcon({
          className: 'tashkent-pin-wrapper',
          html: `<div class="tashkent-cluster-badge" title="Приблизить (${count} заведений)">${count}</div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        });

        const clusterMarker = L.marker([bucket.lat, bucket.lng], { icon });
        clusterMarker.on('click', () => {
          map.flyTo([bucket.lat, bucket.lng], Math.min(map.getZoom() + 2, 16), {
            duration: 0.55,
          });
        });
        clusterMarker.addTo(group);
      }
    }
  }, [clustersOrPins, hoveredPlaceId, selectedPlace]);

  const handleLocateMe = () => {
    if (!navigator.geolocation || !mapRef.current) {
      setGeoStatus('Геолокация недоступна в браузере');
      return;
    }
    setGeoStatus('Определяем координаты...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoStatus('');
        mapRef.current?.flyTo([pos.coords.latitude, pos.coords.longitude], 15, {
          duration: 0.8,
        });
      },
      () => {
        setGeoStatus('Показан центр Ташкента (Сквер Амира Темура)');
        mapRef.current?.flyTo([TASHKENT_CENTER.lat, TASHKENT_CENTER.lng], 13, {
          duration: 0.8,
        });
      },
      { timeout: 6000 },
    );
  };

  const resetWholeTashkent = () => {
    setSelectedPlace(null);
    mapRef.current?.flyTo([TASHKENT_CENTER.lat, TASHKENT_CENTER.lng], 12, {
      duration: 0.65,
    });
  };

  return (
    <div className="relative w-full h-full min-h-[440px]" data-testid="tashkent-map-container">
      <div ref={containerRef} className="w-full h-full" />

      {/* Панель управления картой сверху */}
      <div className="absolute top-3 left-3 right-3 z-[400] flex items-center justify-between gap-2 pointer-events-none">
        <div
          className="pointer-events-auto px-3 py-1.5 rounded-xl border shadow-md text-xs font-semibold backdrop-blur-md tabular-nums"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          На карте Ташкента: <span className="text-orange-600">{places.length}</span> заведений
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleLocateMe}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border shadow-md text-xs font-semibold backdrop-blur-md hover:border-orange-500 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Crosshair className="w-3.5 h-3.5 text-orange-600" />
            <span className="hidden sm:inline">Рядом со мной</span>
          </button>

          <button
            type="button"
            onClick={resetWholeTashkent}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border shadow-md text-xs font-semibold backdrop-blur-md hover:border-orange-500 transition-colors cursor-pointer"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--bg-surface) 92%, transparent)',
              borderColor: 'var(--border-subtle)',
            }}
            title="Показать весь Ташкент"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {geoStatus && (
        <div className="absolute top-14 left-3 z-[400] px-3 py-1.5 rounded-xl bg-stone-900/85 text-white text-xs">
          {geoStatus}
        </div>
      )}

      {/* Выезжающая карточка выбранного на карте заведения */}
      {selectedPlace && (
        <div
          data-testid="map-selected-place-card"
          className="absolute bottom-4 left-3 right-3 sm:left-4 sm:right-auto sm:w-96 z-[450] rounded-2xl border shadow-2xl overflow-hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-semibold text-orange-600">
                  {selectedPlace.category} · {selectedPlace.district}
                </span>
                <h3 className="font-display font-bold text-base leading-snug">
                  {selectedPlace.name}
                </h3>
                <p className="text-xs opacity-75">{selectedPlace.address}</p>
              </div>
              <button
                type="button"
                aria-label="Закрыть карточку на карте"
                onClick={() => setSelectedPlace(null)}
                className="p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedPlace.photos[0] && (
              <img
                src={selectedPlace.photos[0].url}
                alt={selectedPlace.photos[0].alt}
                className="w-full h-32 object-cover rounded-xl"
              />
            )}

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="inline-flex items-center gap-1 font-bold tabular-nums">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                {selectedPlace.rating.toFixed(1)} · ~{formatUzs(selectedPlace.averageCheckUzs)}
              </span>

              <div className="flex items-center gap-1.5">
                <a
                  href={
                    buildRouteLinks(
                      selectedPlace.coordinates.lat,
                      selectedPlace.coordinates.lng,
                      selectedPlace.name,
                    ).yandexMaps
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-[var(--border-subtle)] font-medium hover:border-orange-500"
                >
                  <Navigation className="w-3 h-3 text-orange-600" />
                  Маршрут
                </a>
                <Link
                  to={`/place/${selectedPlace.slug}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold"
                >
                  <span>Открыть меню</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
