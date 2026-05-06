import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { Edit2, Loader2, Plus, Power, Search, Trash2 } from 'lucide-react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { restaurantsApi } from '@/app/lib/api';
import { getApiErrorMessage } from '@/app/lib/http-error';
import type { BusinessType, Restaurant, UpdateRestaurantInput } from '@/app/types';

const DEFAULT_POINT: [number, number] = [24.7136, 46.6753];
const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';
const API_ORIGIN = new URL(API_BASE_URL).origin;

type RestaurantsFilters = {
  q: string;
  status: 'all' | 'ACTIVE' | 'INACTIVE';
  cuisine: string;
  country: string;
  featured: 'all' | 'true' | 'false';
  sort: 'newest' | 'rating';
};

const DEFAULT_EDIT_FORM: UpdateRestaurantInput = {
  name: '',
  cuisine: '',
  country: '',
  phone: '',
  website: '',
  address: '',
  businessType: 'RESTAURANT',
  priceTier: '$$',
  openingHours: '',
  openingTime: '',
  closingTime: '',
  primaryOfferText: '',
  rating: 0,
  isFeatured: false,
};

type NominatimSearchItem = {
  lat: string;
  lon: string;
  display_name?: string;
};

type NominatimReverseResult = {
  display_name?: string;
};

function mediaUrl(path?: string | null) {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_ORIGIN}${path}`;
}

function businessTypeLabel(type?: BusinessType | null) {
  switch (type) {
    case 'CAFE':
      return 'كافيه';
    case 'DESSERT':
      return 'حلويات';
    case 'FASTFOOD':
      return 'وجبات سريعة';
    case 'RESTAURANT':
    default:
      return 'مطعم';
  }
}

function EditLocationPicker({
  value,
  onChange,
}: {
  value: [number, number];
  onChange: (point: [number, number]) => void;
}) {
  useMapEvents({
    click(e) {
      onChange([e.latlng.lat, e.latlng.lng]);
    },
  });
  return <Marker position={value} />;
}

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    const container = map.getContainer();
    if (!container || !container.isConnected) return;
    map.setView(center, Math.max(map.getZoom(), 10), { animate: false });
  }, [center, map]);
  return null;
}

export function RestaurantsList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [status, setStatus] = useState<'all' | 'ACTIVE' | 'INACTIVE'>('all');
  const [cuisineFilter, setCuisineFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [featuredFilter, setFeaturedFilter] = useState<'all' | 'true' | 'false'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'rating'>('newest');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [editForm, setEditForm] = useState<UpdateRestaurantInput>(DEFAULT_EDIT_FORM);
  const [editFiles, setEditFiles] = useState<File[]>([]);
  const [editLocation, setEditLocation] = useState<[number, number]>(DEFAULT_POINT);
  const [editAddress, setEditAddress] = useState('');
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressMessage, setAddressMessage] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const currentFilters: RestaurantsFilters = {
    q: searchTerm,
    status,
    cuisine: cuisineFilter,
    country: countryFilter,
    featured: featuredFilter,
    sort: sortBy,
  };

  useEffect(() => {
    const id = setTimeout(() => {
      void loadRestaurants(currentFilters);
    }, 300);
    return () => clearTimeout(id);
  }, [countryFilter, cuisineFilter, featuredFilter, searchTerm, sortBy, status]);

  async function loadRestaurants(filters: RestaurantsFilters) {
    setLoading(true);
    setError('');
    try {
      const response = await restaurantsApi.list({
        page: 1,
        limit: 40,
        q: filters.q,
        cuisine: filters.cuisine || undefined,
        country: filters.country || undefined,
        featured: filters.featured === 'all' ? undefined : filters.featured,
        status: filters.status === 'all' ? undefined : filters.status,
        sort: filters.sort,
      });
      setRestaurants(response.data);
      setTotal(response.total);
    } catch {
      setError('تعذر تحميل بيانات المطاعم والكافيهات.');
    } finally {
      setLoading(false);
    }
  }

  function openEditModal(restaurant: Restaurant) {
    setEditingRestaurant(restaurant);
    setEditFiles([]);
    setAddressMessage('');
    setEditAddress(restaurant.address ?? '');
    setEditLocation(
      typeof restaurant.latitude === 'number' && typeof restaurant.longitude === 'number'
        ? [restaurant.latitude, restaurant.longitude]
        : DEFAULT_POINT,
    );
    setEditForm({
      name: restaurant.name,
      cuisine: restaurant.cuisine,
      country: restaurant.country ?? '',
      phone: restaurant.phone,
      website: restaurant.website ?? '',
      address: restaurant.address ?? '',
      businessType: restaurant.businessType ?? 'RESTAURANT',
      priceTier: restaurant.priceTier ?? '$$',
      openingHours: restaurant.openingHours ?? '',
      openingTime: restaurant.openingTime ?? '',
      closingTime: restaurant.closingTime ?? '',
      primaryOfferText: restaurant.primaryOfferText ?? '',
      rating: restaurant.rating,
      isFeatured: restaurant.isFeatured,
      latitude: restaurant.latitude ?? undefined,
      longitude: restaurant.longitude ?? undefined,
    });
  }

  function closeEditModal() {
    setEditingRestaurant(null);
    setEditForm(DEFAULT_EDIT_FORM);
    setEditFiles([]);
    setEditLocation(DEFAULT_POINT);
    setEditAddress('');
    setAddressMessage('');
  }

  async function reverseGeocode(point: [number, number]) {
    try {
      setAddressLoading(true);
      setAddressMessage('جاري تحديد العنوان من الخريطة...');
      const url = new URL(`${NOMINATIM_BASE_URL}/reverse`);
      url.searchParams.set('format', 'jsonv2');
      url.searchParams.set('lat', String(point[0]));
      url.searchParams.set('lon', String(point[1]));
      url.searchParams.set('accept-language', 'ar');
      const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('reverse geocode failed');

      const data = (await response.json()) as NominatimReverseResult;
      if (data.display_name) {
        setEditAddress(data.display_name);
        setEditForm((prev) => ({ ...prev, address: data.display_name ?? '' }));
        setAddressMessage('تم تحديث العنوان تلقائيًا.');
      } else {
        setAddressMessage('تم تحديد النقطة، لكن لم يتم العثور على عنوان واضح.');
      }
    } catch {
      setAddressMessage('تعذر تحديد العنوان من الخريطة.');
    } finally {
      setAddressLoading(false);
    }
  }

  async function geocodeAddress() {
    const q = editAddress.trim();
    if (!q) {
      setAddressMessage('اكتب العنوان أولاً.');
      return;
    }
    try {
      setAddressLoading(true);
      setAddressMessage('جاري تحديد الإحداثيات من العنوان...');
      const url = new URL(`${NOMINATIM_BASE_URL}/search`);
      url.searchParams.set('format', 'jsonv2');
      url.searchParams.set('q', q);
      url.searchParams.set('limit', '1');
      url.searchParams.set('accept-language', 'ar');

      const response = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error('search geocode failed');
      const result = ((await response.json()) as NominatimSearchItem[])[0];
      if (!result) {
        setAddressMessage('لا يوجد موقع مطابق لهذا العنوان.');
        return;
      }
      const nextLocation: [number, number] = [Number(result.lat), Number(result.lon)];
      setEditLocation(nextLocation);
      if (result.display_name) {
        setEditAddress(result.display_name);
        setEditForm((prev) => ({ ...prev, address: result.display_name ?? '' }));
      }
      setAddressMessage('تم تحديد الموقع على الخريطة.');
    } catch {
      setAddressMessage('تعذر تحويل العنوان إلى موقع.');
    } finally {
      setAddressLoading(false);
    }
  }

  async function refreshList() {
    await loadRestaurants(currentFilters);
  }

  async function saveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editingRestaurant) return;

    setSavingEdit(true);
    setError('');
    try {
      const payload: UpdateRestaurantInput = {
        ...editForm,
        address: editAddress.trim(),
        latitude: editLocation[0],
        longitude: editLocation[1],
        rating: Number(editForm.rating ?? 0),
      };
      await restaurantsApi.update(editingRestaurant.id, payload);
      if (editFiles.length > 0) {
        await restaurantsApi.uploadMedia(editingRestaurant.id, editFiles);
      }
      closeEditModal();
      await refreshList();
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'تعذر حفظ التعديلات.'));
    } finally {
      setSavingEdit(false);
    }
  }

  async function toggleStatus(restaurant: Restaurant) {
    setBusyId(restaurant.id);
    try {
      const nextStatus = restaurant.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      await restaurantsApi.update(restaurant.id, { status: nextStatus });
      await refreshList();
    } catch {
      setError('تعذر تحديث حالة المكان.');
    } finally {
      setBusyId(null);
    }
  }

  async function removeRestaurant(restaurant: Restaurant) {
    const ok = window.confirm(`تأكيد حذف "${restaurant.name}"؟`);
    if (!ok) return;
    setBusyId(restaurant.id);
    try {
      await restaurantsApi.remove(restaurant.id);
      await refreshList();
    } catch {
      setError('تعذر حذف الكيان.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة المطاعم والكافيهات</h1>
          <p className="mt-1 text-sm text-gray-500">تحكم كامل في العناصر الظاهرة بالموقع.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            to="/restaurants/new"
            className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
          >
            <Plus className="-mr-1 ml-2 h-5 w-5" />
            إضافة مطعم/كافيه
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-5">
        <div className="relative w-full xl:col-span-2">
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full rounded-md border-0 py-2 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
            placeholder="ابحث بالاسم أو التصنيف..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as 'all' | 'ACTIVE' | 'INACTIVE')}
          className="block w-full rounded-md border-0 py-2 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
        >
          <option value="all">الحالة: الكل</option>
          <option value="ACTIVE">نشط</option>
          <option value="INACTIVE">غير نشط</option>
        </select>

        <input
          type="text"
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="block w-full rounded-md border-0 py-2 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
          placeholder="تصفية بالدولة"
        />

        <input
          type="text"
          value={cuisineFilter}
          onChange={(e) => setCuisineFilter(e.target.value)}
          className="block w-full rounded-md border-0 py-2 px-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
          placeholder="تصفية بالتصنيف"
        />

        <select
          value={featuredFilter}
          onChange={(e) => setFeaturedFilter(e.target.value as 'all' | 'true' | 'false')}
          className="block w-full rounded-md border-0 py-2 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
        >
          <option value="all">الظهور: الكل</option>
          <option value="true">مميز فقط</option>
          <option value="false">غير مميز</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'rating')}
          className="block w-full rounded-md border-0 py-2 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
        >
          <option value="newest">ترتيب: الأحدث</option>
          <option value="rating">ترتيب: الأعلى تقييمًا</option>
        </select>
      </div>

      {error && <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3.5 pr-4 pl-3 text-sm font-semibold text-gray-900 sm:pr-6">الاسم</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">التصنيف</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">النوع/السعر</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">العرض</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">الحالة</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {loading && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-sm text-gray-500">
                    جاري تحميل البيانات...
                  </td>
                </tr>
              )}
              {!loading && restaurants.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-sm text-gray-500">
                    لا توجد نتائج مطابقة.
                  </td>
                </tr>
              )}
              {restaurants.map((restaurant) => (
                <tr key={restaurant.id} className="transition-colors hover:bg-gray-50">
                  <td className="whitespace-nowrap py-4 pr-4 pl-3 text-sm font-medium text-gray-900 sm:pr-6">{restaurant.name}</td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{restaurant.cuisine}</td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {businessTypeLabel(restaurant.businessType)} / {restaurant.priceTier ?? '$$'}
                  </td>
                  <td className="max-w-[260px] truncate px-3 py-4 text-sm text-gray-500">{restaurant.primaryOfferText || '-'}</td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                        restaurant.status === 'ACTIVE'
                          ? 'bg-green-50 text-green-700 ring-green-600/20'
                          : 'bg-red-50 text-red-700 ring-red-600/20'
                      }`}
                    >
                      {restaurant.status === 'ACTIVE' ? 'نشط' : 'غير نشط'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(restaurant)}
                        disabled={busyId === restaurant.id}
                        className="inline-flex items-center gap-1 rounded-md border border-indigo-200 px-2 py-1 text-xs text-indigo-700 hover:bg-indigo-50 disabled:opacity-60"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                        تعديل
                      </button>
                      <button
                        onClick={() => void toggleStatus(restaurant)}
                        disabled={busyId === restaurant.id}
                        className="inline-flex items-center gap-1 rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                      >
                        {busyId === restaurant.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Power className="h-3.5 w-3.5" />}
                        {restaurant.status === 'ACTIVE' ? 'تعطيل' : 'تفعيل'}
                      </button>
                      <button
                        onClick={() => void removeRestaurant(restaurant)}
                        disabled={busyId === restaurant.id}
                        className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="border-t border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 sm:px-6">
          إجمالي النتائج: <span className="font-semibold">{total}</span>
        </div>
      </div>

      {editingRestaurant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={closeEditModal}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-4 text-lg font-semibold text-gray-900">تعديل بيانات المكان</h2>
            <form className="space-y-4" onSubmit={saveEdit}>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="text-sm text-gray-700">
                  الاسم
                  <input
                    required
                    value={editForm.name ?? ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </label>
                <label className="text-sm text-gray-700">
                  التصنيف
                  <input
                    required
                    value={editForm.cuisine ?? ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, cuisine: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </label>
                <label className="text-sm text-gray-700">
                  نوع المكان
                  <select
                    value={editForm.businessType ?? 'RESTAURANT'}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        businessType: e.target.value as BusinessType,
                      }))
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  >
                    <option value="RESTAURANT">مطعم</option>
                    <option value="CAFE">كافيه</option>
                    <option value="DESSERT">حلويات</option>
                    <option value="FASTFOOD">وجبات سريعة</option>
                  </select>
                </label>
                <label className="text-sm text-gray-700">
                  مستوى السعر
                  <select
                    value={editForm.priceTier ?? '$$'}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, priceTier: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  >
                    <option value="$">$</option>
                    <option value="$$">$$</option>
                    <option value="$$$">$$$</option>
                  </select>
                </label>
                <label className="text-sm text-gray-700 sm:col-span-2">
                  ساعات العمل
                  <input
                    value={editForm.openingHours ?? ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, openingHours: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </label>
                <label className="text-sm text-gray-700">
                  وقت الفتح
                  <input
                    type="time"
                    value={editForm.openingTime ?? ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, openingTime: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </label>
                <label className="text-sm text-gray-700">
                  وقت القفل
                  <input
                    type="time"
                    value={editForm.closingTime ?? ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, closingTime: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </label>
                <label className="text-sm text-gray-700 sm:col-span-2">
                  العرض الأساسي الظاهر بالموقع
                  <input
                    value={editForm.primaryOfferText ?? ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, primaryOfferText: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </label>
                <label className="text-sm text-gray-700">
                  الدولة
                  <input
                    value={editForm.country ?? ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, country: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </label>
                <label className="text-sm text-gray-700">
                  الهاتف
                  <input
                    value={editForm.phone ?? ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, phone: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                    dir="ltr"
                  />
                </label>
                <label className="text-sm text-gray-700">
                  التقييم
                  <input
                    type="number"
                    min={0}
                    max={5}
                    step={0.1}
                    value={editForm.rating ?? 0}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, rating: Number(e.target.value) }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                </label>
                <label className="text-sm text-gray-700">
                  الموقع الإلكتروني
                  <input
                    value={editForm.website ?? ''}
                    onChange={(e) => setEditForm((prev) => ({ ...prev, website: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2"
                    dir="ltr"
                  />
                </label>
              </div>

              <label className="block text-sm text-gray-700">
                العنوان
                <div className="mt-1 flex flex-col gap-2 sm:flex-row">
                  <input
                    value={editAddress}
                    onChange={(e) => {
                      const next = e.target.value;
                      setEditAddress(next);
                      setEditForm((prev) => ({ ...prev, address: next }));
                    }}
                    className="w-full rounded-md border border-gray-300 px-3 py-2"
                  />
                  <button
                    type="button"
                    onClick={() => void geocodeAddress()}
                    disabled={addressLoading}
                    className="inline-flex items-center justify-center gap-1 rounded-md border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-60"
                  >
                    {addressLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
                    تحديد على الخريطة
                  </button>
                </div>
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input value={editLocation[0]} readOnly dir="ltr" className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-left text-sm" />
                <input value={editLocation[1]} readOnly dir="ltr" className="w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-left text-sm" />
              </div>

              <div className="h-60 w-full overflow-hidden rounded-lg border border-gray-200">
                <MapContainer center={editLocation} zoom={8} style={{ height: '100%', width: '100%' }}>
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <RecenterMap center={editLocation} />
                  <EditLocationPicker
                    value={editLocation}
                    onChange={(point) => {
                      setEditLocation(point);
                      void reverseGeocode(point);
                    }}
                  />
                </MapContainer>
              </div>
              {addressMessage && <p className="text-xs text-indigo-600">{addressMessage}</p>}

              <div className="space-y-2">
                <p className="text-sm text-gray-700">صورة المكان</p>
                {editingRestaurant.coverImageUrl && (
                  <img
                    src={mediaUrl(editingRestaurant.coverImageUrl) ?? undefined}
                    alt={editingRestaurant.name}
                    className="h-28 w-40 rounded-md border border-gray-200 object-cover"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const selected = Array.from(e.target.files ?? []).slice(0, 1);
                    setEditFiles(selected);
                  }}
                  className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
                />
              </div>

              <label className="mt-2 inline-flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={Boolean(editForm.isFeatured)}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, isFeatured: e.target.checked }))}
                />
                كيان مميز
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {savingEdit ? <Loader2 className="h-4 w-4 animate-spin" /> : 'حفظ التعديلات'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
