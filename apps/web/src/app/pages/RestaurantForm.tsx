import { useEffect, useState } from 'react';
import { ArrowRight, Loader2, Search, Star, Upload } from 'lucide-react';
import { useNavigate } from 'react-router';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { restaurantsApi } from '@/app/lib/api';
import { getApiErrorMessage } from '@/app/lib/http-error';
import type { BusinessType } from '@/app/types';

const DEFAULT_POINT: [number, number] = [24.7136, 46.6753];
const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org';

type NominatimSearchItem = {
  lat: string;
  lon: string;
  display_name?: string;
};

type NominatimReverseResult = {
  display_name?: string;
};

function LocationPicker({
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

export function RestaurantForm() {
  const navigate = useNavigate();
  const [isFeatured, setIsFeatured] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [location, setLocation] = useState<[number, number]>(DEFAULT_POINT);
  const [address, setAddress] = useState('');
  const [addressLoading, setAddressLoading] = useState(false);
  const [addressMessage, setAddressMessage] = useState('');
  const [error, setError] = useState('');

  async function reverseGeocode(point: [number, number]) {
    try {
      setAddressLoading(true);
      setAddressMessage('جاري تحديد العنوان من الخريطة...');
      const url = new URL(`${NOMINATIM_BASE_URL}/reverse`);
      url.searchParams.set('format', 'jsonv2');
      url.searchParams.set('lat', String(point[0]));
      url.searchParams.set('lon', String(point[1]));
      url.searchParams.set('accept-language', 'ar');

      const response = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('reverse geocode failed');

      const data = (await response.json()) as NominatimReverseResult;
      if (data.display_name) {
        setAddress(data.display_name);
        setAddressMessage('تم تحديث العنوان تلقائياً.');
      } else {
        setAddressMessage('تم تحديد الموقع، لكن لم يتم العثور على عنوان واضح.');
      }
    } catch {
      setAddressMessage('تعذر تحديد العنوان من الخريطة حالياً.');
    } finally {
      setAddressLoading(false);
    }
  }

  async function geocodeAddress() {
    const q = address.trim();
    if (!q) {
      setAddressMessage('اكتب العنوان أولاً ثم اضغط "تحديد على الخريطة".');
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

      const response = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('search geocode failed');

      const result = ((await response.json()) as NominatimSearchItem[])[0];
      if (!result) {
        setAddressMessage('لم يتم العثور على موقع مطابق لهذا العنوان.');
        return;
      }

      const nextLocation: [number, number] = [Number(result.lat), Number(result.lon)];
      setLocation(nextLocation);
      if (result.display_name) setAddress(result.display_name);
      setAddressMessage('تم تحديد الموقع على الخريطة.');
    } catch {
      setAddressMessage('تعذر تحويل العنوان إلى موقع حالياً.');
    } finally {
      setAddressLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    const form = new FormData(e.currentTarget);

    try {
      const restaurant = await restaurantsApi.create({
        name: String(form.get('name')),
        cuisine: String(form.get('cuisine')),
        businessType: String(form.get('businessType') || 'RESTAURANT') as BusinessType,
        country: String(form.get('country') || ''),
        priceTier: String(form.get('priceTier') || '$$'),
        openingHours: String(form.get('openingHours') || ''),
        openingTime: String(form.get('openingTime') || ''),
        closingTime: String(form.get('closingTime') || ''),
        primaryOfferText: String(form.get('primaryOfferText') || ''),
        phone: String(form.get('phone')),
        website: String(form.get('website') || ''),
        description: String(form.get('description') || ''),
        rating: Number(form.get('rating') || 0),
        address: address.trim(),
        latitude: Number(location[0]),
        longitude: Number(location[1]),
        isFeatured,
      });

      if (files.length > 0) {
        await restaurantsApi.uploadMedia(restaurant.id, files);
      }

      navigate('/restaurants');
    } catch (submitError) {
      setError(getApiErrorMessage(submitError, 'تعذر حفظ المكان حالياً. حاول مرة أخرى.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="rounded-full p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <ArrowRight className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إضافة مطعم / كافيه جديد</h1>
          <p className="mt-1 text-sm text-gray-500">
            البيانات التي تضيفها هنا تظهر مباشرة في موقع المستخدم.
          </p>
        </div>
      </div>

      <form className="space-y-8" onSubmit={handleSubmit}>
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6 shadow-sm">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-semibold text-amber-900">
              <Star className="h-5 w-5 fill-current text-amber-500" />
              تمييز المكان
            </h3>
            <p className="mt-1 text-sm text-amber-700">يظهر ضمن العناصر المميزة في الموقع.</p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              className="peer sr-only"
              checked={isFeatured}
              onChange={() => setIsFeatured((prev) => !prev)}
            />
            <div className="h-7 w-14 rounded-full bg-gray-200 after:absolute after:top-0.5 after:right-[4px] after:h-6 after:w-6 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-amber-500 peer-checked:after:-translate-x-full" />
          </label>
        </div>

        <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="border-b border-gray-100 pb-4 text-lg font-semibold text-gray-900">المعلومات الأساسية</h2>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <label className="block">
              <span className="block text-sm font-medium text-gray-900">
                اسم المكان <span className="text-red-500">*</span>
              </span>
              <input
                type="text"
                name="name"
                required
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">
                التصنيف <span className="text-red-500">*</span>
              </span>
              <input
                name="cuisine"
                required
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
                placeholder="مثل: قهوة مختصة / مشويات / برجر"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">نوع المكان</span>
              <select
                name="businessType"
                defaultValue="RESTAURANT"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              >
                <option value="RESTAURANT">مطعم</option>
                <option value="CAFE">كافيه</option>
                <option value="DESSERT">حلويات</option>
                <option value="FASTFOOD">وجبات سريعة</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">الدولة</span>
              <input
                name="country"
                defaultValue="Saudi Arabia"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">مستوى السعر</span>
              <select
                name="priceTier"
                defaultValue="$$"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              >
                <option value="$">$</option>
                <option value="$$">$$</option>
                <option value="$$$">$$$</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">ساعات العمل</span>
              <input
                name="openingHours"
                placeholder="09:00 ص - 01:00 ص"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">وقت الفتح</span>
              <input
                type="time"
                name="openingTime"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">وقت القفل</span>
              <input
                type="time"
                name="closingTime"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="block text-sm font-medium text-gray-900">العرض الأساسي في الموقع</span>
              <input
                name="primaryOfferText"
                placeholder="خصم 20% على الطلب الأول"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">
                رقم الهاتف <span className="text-red-500">*</span>
              </span>
              <input
                type="tel"
                name="phone"
                required
                dir="ltr"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-left text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">الموقع الإلكتروني</span>
              <input
                type="url"
                name="website"
                dir="ltr"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-left text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-900">التقييم</span>
              <input
                type="number"
                name="rating"
                min={0}
                max={5}
                step={0.1}
                defaultValue={0}
                dir="ltr"
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-left text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>

            <label className="block sm:col-span-2">
              <span className="block text-sm font-medium text-gray-900">الوصف</span>
              <textarea
                name="description"
                rows={3}
                className="mt-2 block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
              />
            </label>
          </div>
        </div>

        <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="border-b border-gray-100 pb-4 text-lg font-semibold text-gray-900">العنوان والموقع</h2>

          <label className="block">
            <span className="block text-sm font-medium text-gray-900">العنوان التفصيلي</span>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                name="address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                className="block w-full rounded-md border-0 px-3 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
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

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <input value={location[0]} readOnly dir="ltr" className="block w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-left text-sm" />
            <input value={location[1]} readOnly dir="ltr" className="block w-full rounded-md border border-gray-300 bg-gray-50 px-3 py-2 text-left text-sm" />
          </div>

          <div className="h-72 w-full overflow-hidden rounded-lg border border-gray-200">
            <MapContainer center={location} zoom={8} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <RecenterMap center={location} />
              <LocationPicker
                value={location}
                onChange={(point) => {
                  setLocation(point);
                  void reverseGeocode(point);
                }}
              />
            </MapContainer>
          </div>
          {addressMessage && <p className="text-xs text-indigo-600">{addressMessage}</p>}
        </div>

        <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="border-b border-gray-100 pb-4 text-lg font-semibold text-gray-900">الصورة الرئيسية</h2>
          <label className="cursor-pointer rounded-lg border border-dashed border-gray-300 bg-gray-50/50 px-6 py-10 text-center transition-colors hover:bg-gray-50">
            <Upload className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-4 text-sm font-semibold text-indigo-600">رفع صورة</p>
            <p className="mt-2 text-xs text-gray-500">PNG أو JPG</p>
            <input
              type="file"
              className="sr-only"
              accept="image/*"
              onChange={(event) => {
                const selected = Array.from(event.target.files ?? []).slice(0, 1);
                setFiles(selected);
              }}
            />
          </label>
          {files.length > 0 && <p className="text-xs text-gray-600">الصورة المختارة: {files[0].name}</p>}
        </div>

        {error && (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex items-center justify-end gap-4 border-t border-gray-200 pt-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-4 py-2 text-sm font-semibold text-gray-900 hover:text-gray-700"
          >
            إلغاء
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-8 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-60"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                جاري الحفظ...
              </span>
            ) : (
              'حفظ'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
