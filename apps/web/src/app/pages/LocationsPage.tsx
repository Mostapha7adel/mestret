import { useEffect, useMemo, useState } from 'react';
import { divIcon, latLngBounds, point, type DivIcon } from 'leaflet';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Building2, MapPin, Sparkles, ToggleLeft } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { restaurantsApi } from '@/app/lib/api';
import type { Restaurant } from '@/app/types';

const DEFAULT_CENTER: [number, number] = [24.7136, 46.6753];
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';
const API_ORIGIN = new URL(API_BASE_URL).origin;

type GeoRestaurant = Restaurant & {
  latitude: number;
  longitude: number;
};

function mediaUrl(path?: string | null) {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }
  return `${API_ORIGIN}${path}`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function restaurantMarkerIcon(image: string | null, name: string): DivIcon {
  if (image) {
    return divIcon({
      className: '',
      iconSize: point(42, 52),
      iconAnchor: point(21, 52),
      popupAnchor: point(0, -48),
      html: `
        <div style="display:flex;flex-direction:column;align-items:center;gap:2px;">
          <div style="width:38px;height:38px;border-radius:9999px;overflow:hidden;border:2px solid #ffffff;box-shadow:0 2px 8px rgba(0,0,0,0.25);background:#eef2ff;">
            <img src="${escapeHtml(image)}" alt="${escapeHtml(name)}" style="width:100%;height:100%;object-fit:cover;" />
          </div>
          <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:9px solid #4f46e5;margin-top:-2px;"></div>
        </div>
      `,
    });
  }

  return divIcon({
    className: '',
    iconSize: point(28, 40),
    iconAnchor: point(14, 40),
    popupAnchor: point(0, -36),
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;">
        <div style="width:20px;height:20px;border-radius:9999px;background:#4f46e5;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.22);"></div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:9px solid #4f46e5;margin-top:-2px;"></div>
      </div>
    `,
  });
}

function FitToRestaurants({ markers }: { markers: GeoRestaurant[] }) {
  const map = useMap();

  useEffect(() => {
    if (markers.length === 0) return;
    const container = map.getContainer();
    if (!container || !container.isConnected) return;
    const bounds = latLngBounds(
      markers.map((item) => [item.latitude, item.longitude] as [number, number]),
    );
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 11 });
  }, [map, markers]);

  return null;
}

function cityFromAddress(address?: string | null): string {
  if (!address) return 'غير محدد';
  const normalized = address.replaceAll('،', ',').trim();
  const firstPart = normalized.split(',')[0]?.trim();
  return firstPart || 'غير محدد';
}

export function LocationsPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const response = await restaurantsApi.list({ page: 1, limit: 200 });
        setRestaurants(response.data);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const geoRestaurants = useMemo(
    () =>
      restaurants.filter(
        (item): item is GeoRestaurant =>
          typeof item.latitude === 'number' && typeof item.longitude === 'number',
      ),
    [restaurants],
  );

  const totals = useMemo(() => {
    const total = restaurants.length;
    const withLocation = geoRestaurants.length;
    const featured = restaurants.filter((item) => item.isFeatured).length;
    const active = restaurants.filter((item) => item.status === 'ACTIVE').length;
    return { total, withLocation, featured, active };
  }, [geoRestaurants.length, restaurants]);

  const cuisineStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const restaurant of restaurants) {
      const key = restaurant.cuisine || 'غير مصنف';
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [restaurants]);

  const countryStats = useMemo(() => {
    const map = new Map<string, number>();
    for (const restaurant of restaurants) {
      const country = (restaurant.country ?? '').trim() || cityFromAddress(restaurant.address);
      map.set(country, (map.get(country) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [restaurants]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">المواقع والإحصائيات</h1>
        <p className="mt-1 text-sm text-gray-500">
          متابعة انتشار المطاعم على النظام وتحليل التوزيع حسب التصنيف والمنطقة.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">إجمالي المطاعم</p>
          <div className="mt-2 flex items-center gap-2 text-gray-900">
            <Building2 className="h-4 w-4 text-indigo-600" />
            <span className="text-2xl font-semibold">{totals.total}</span>
          </div>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">مطاعم بموقع جغرافي</p>
          <div className="mt-2 flex items-center gap-2 text-gray-900">
            <MapPin className="h-4 w-4 text-blue-600" />
            <span className="text-2xl font-semibold">{totals.withLocation}</span>
          </div>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">مطاعم مميزة</p>
          <div className="mt-2 flex items-center gap-2 text-gray-900">
            <Sparkles className="h-4 w-4 text-amber-600" />
            <span className="text-2xl font-semibold">{totals.featured}</span>
          </div>
        </div>
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">مطاعم نشطة</p>
          <div className="mt-2 flex items-center gap-2 text-gray-900">
            <ToggleLeft className="h-4 w-4 text-emerald-600" />
            <span className="text-2xl font-semibold">{totals.active}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
        {loading ? (
          <div className="flex h-[430px] items-center justify-center text-sm text-gray-500">
            جار تحميل الخريطة...
          </div>
        ) : (
          <MapContainer
            center={DEFAULT_CENTER}
            zoom={6}
            style={{ height: 430, width: '100%', borderRadius: '12px' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitToRestaurants markers={geoRestaurants} />
            {geoRestaurants.map((restaurant) => {
              const image = mediaUrl(restaurant.coverImageUrl);
              return (
                <Marker
                  key={restaurant.id}
                  position={[restaurant.latitude, restaurant.longitude]}
                  icon={restaurantMarkerIcon(image, restaurant.name)}
                >
                  <Popup>
                    <div className="w-52 space-y-2 text-right" dir="rtl">
                      {image && (
                        <img
                          src={image}
                          alt={restaurant.name}
                          className="h-24 w-full rounded-md border border-gray-200 object-cover"
                        />
                      )}
                      <p className="font-semibold">{restaurant.name}</p>
                      <p className="text-xs text-gray-600">{restaurant.cuisine}</p>
                      <p className="text-xs text-gray-500">{restaurant.address ?? 'بدون عنوان'}</p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-gray-900">توزيع المطاعم حسب التصنيف</h2>
          <div className="h-72" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cuisineStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: '#6b7280', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-sm font-semibold text-gray-900">توزيع المطاعم حسب الدولة</h2>
          <div className="space-y-3">
            {countryStats.length === 0 && (
              <p className="text-sm text-gray-500">لا توجد بيانات دول حالياً.</p>
            )}
            {countryStats.map((item, index) => (
              <div
                key={`${item.name}-${index}`}
                className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2"
              >
                <span className="text-sm text-gray-700">{item.name}</span>
                <span className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
