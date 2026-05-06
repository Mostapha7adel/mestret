import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  Edit2,
  Loader2,
  Percent,
  Plus,
  Search,
  Store,
  Trash2,
} from 'lucide-react';
import { approvalsApi, offersApi, restaurantsApi } from '@/app/lib/api';
import { useAuth } from '@/app/auth/AuthContext';
import type { CreateOfferInput, Offer, Restaurant } from '@/app/types';

function statusLabel(status: Offer['status']) {
  const map: Record<Offer['status'], string> = {
    DRAFT: 'مسودة',
    PENDING_APPROVAL: 'بانتظار الاعتماد',
    APPROVED: 'معتمد',
    REJECTED: 'مرفوض',
    ACTIVE: 'نشط',
    PAUSED: 'متوقف',
    EXPIRED: 'منتهي',
  };
  return map[status];
}

function toDateInput(value?: string | null) {
  return value ? value.slice(0, 10) : '';
}

function isAdminRole(role?: string) {
  return role === 'SUPER_ADMIN' || role === 'ADMIN';
}

const DEFAULT_FORM: CreateOfferInput = {
  title: '',
  code: '',
  type: 'نسبة مئوية',
  value: '',
  target: 'الكل',
};

export function OffersList() {
  const { user } = useAuth();
  const isManager = user?.role === 'RESTAURANT_MANAGER';
  const [searchTerm, setSearchTerm] = useState('');
  const [offers, setOffers] = useState<Offer[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [createForm, setCreateForm] = useState<CreateOfferInput>(DEFAULT_FORM);
  const [editingOfferId, setEditingOfferId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const canChooseGlobal = useMemo(() => !isManager, [isManager]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadOffers(searchTerm);
    }, 350);
    return () => clearTimeout(id);
  }, [searchTerm]);

  useEffect(() => {
    void loadOffers('');
    void loadRestaurants();
  }, []);

  async function loadRestaurants() {
    try {
      const data = await restaurantsApi.list({ page: 1, limit: 200 });
      setRestaurants(data.data);
      if (isManager && data.data.length > 0) {
        setCreateForm((prev) => ({
          ...prev,
          restaurantId: prev.restaurantId ?? data.data[0].id,
          target: prev.target || data.data[0].name,
        }));
      }
    } catch {
      // no-op
    }
  }

  async function loadOffers(q: string) {
    setLoading(true);
    setError('');
    try {
      const response = await offersApi.list({ page: 1, limit: 30, q });
      setOffers(response.data);
    } catch {
      setError('تعذر تحميل العروض حالياً.');
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setEditingOfferId(null);
    setCreateForm((prev) => ({
      ...DEFAULT_FORM,
      restaurantId: isManager ? prev.restaurantId : undefined,
    }));
  }

  function startCreate() {
    resetForm();
    setShowForm((prev) => !prev);
  }

  function startEdit(offer: Offer) {
    setEditingOfferId(offer.id);
    setCreateForm({
      title: offer.title,
      code: offer.code,
      type: offer.type,
      value: offer.value,
      target: offer.target,
      restaurantId: offer.restaurantId ?? (isManager ? restaurants[0]?.id : undefined),
      startAt: toDateInput(offer.startAt),
      endAt: toDateInput(offer.endAt),
    });
    setShowForm(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload: CreateOfferInput = { ...createForm };
      if (!payload.restaurantId) {
        delete payload.restaurantId;
      }

      if (isManager && !payload.restaurantId) {
        setError('مدير المطعم يجب أن يحدد مطعماً للعرض.');
        return;
      }

      if (editingOfferId) {
        await offersApi.update(editingOfferId, payload);
      } else {
        await offersApi.create(payload);
      }
      setShowForm(false);
      resetForm();
      await loadOffers(searchTerm);
    } catch {
      setError(editingOfferId ? 'تعذر تحديث العرض.' : 'تعذر إنشاء العرض.');
    } finally {
      setSaving(false);
    }
  }

  async function submitForApproval(id: number) {
    setBusyId(id);
    try {
      await offersApi.submit(id);
      await loadOffers(searchTerm);
    } catch {
      setError('تعذر إرسال العرض للاعتماد.');
    } finally {
      setBusyId(null);
    }
  }

  async function approve(id: number) {
    setBusyId(id);
    try {
      await approvalsApi.approve('OFFER', id);
      await loadOffers(searchTerm);
    } catch {
      setError('تعذر اعتماد العرض.');
    } finally {
      setBusyId(null);
    }
  }

  async function reject(id: number) {
    const reason = window.prompt('سبب الرفض') ?? '';
    if (!reason.trim()) return;
    setBusyId(id);
    try {
      await approvalsApi.reject('OFFER', id, reason);
      await loadOffers(searchTerm);
    } catch {
      setError('تعذر رفض العرض.');
    } finally {
      setBusyId(null);
    }
  }

  async function removeOffer(offer: Offer) {
    const ok = window.confirm(`تأكيد حذف العرض "${offer.title}"؟`);
    if (!ok) return;
    setBusyId(offer.id);
    try {
      await offersApi.remove(offer.id);
      await loadOffers(searchTerm);
    } catch {
      setError('تعذر حذف العرض.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الكوبونات والعروض</h1>
          <p className="mt-1 text-sm text-gray-500">إدارة الخصومات والكوبونات الترويجية وعروض المطاعم.</p>
        </div>
        <button
          onClick={startCreate}
          className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="-mr-1 ml-2 h-5 w-5" />
          {showForm && !editingOfferId ? 'إغلاق' : 'عرض جديد'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submitForm} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            value={createForm.title}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, title: e.target.value }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="عنوان العرض"
            required
          />
          <input
            value={createForm.code}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="الكود"
            required
          />
          <input
            value={createForm.type}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, type: e.target.value }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="نوع العرض"
            required
          />
          <input
            value={createForm.value}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, value: e.target.value }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="القيمة"
            required
          />
          <input
            value={createForm.target}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, target: e.target.value }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="ينطبق على"
            required
          />
          <select
            value={createForm.restaurantId ?? 0}
            onChange={(e) => {
              const value = Number(e.target.value);
              const selectedRestaurant = restaurants.find((item) => item.id === value);
              setCreateForm((prev) => ({
                ...prev,
                restaurantId: value === 0 ? undefined : value,
                target: value === 0 ? prev.target : (selectedRestaurant?.name ?? prev.target),
              }));
            }}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            {canChooseGlobal && <option value={0}>عام لكل المطاعم</option>}
            {restaurants.map((restaurant) => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={createForm.startAt ?? ''}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, startAt: e.target.value || undefined }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={createForm.endAt ?? ''}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, endAt: e.target.value || undefined }))}
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editingOfferId ? 'تحديث' : 'حفظ'}
            </button>
            {editingOfferId && (
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="inline-flex items-center justify-center rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                إلغاء
              </button>
            )}
          </div>
        </form>
      )}

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex gap-4 items-center">
        <div className="relative w-full sm:w-96">
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full rounded-md border-0 py-2 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
            placeholder="ابحث بالكود أو اسم العرض..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-500">جارٍ تحميل العروض...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col relative overflow-hidden"
            >
              <div
                className={`absolute top-0 right-0 w-2 h-full ${
                  offer.status === 'ACTIVE' ? 'bg-green-500' : 'bg-indigo-400'
                }`}
              />
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium mb-2 bg-gray-100 text-gray-800">
                    {statusLabel(offer.status)}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900">{offer.title}</h3>
                </div>
                <div className="bg-indigo-50 text-indigo-700 font-mono font-bold px-3 py-1 rounded-md border border-indigo-100 text-sm">
                  {offer.code}
                </div>
              </div>

              <div className="space-y-3 mt-auto">
                <div className="flex items-center text-sm text-gray-600">
                  <Percent className="h-4 w-4 ml-2 text-gray-400" />
                  <span className="font-medium ml-1">القيمة/النوع:</span> {offer.value} ({offer.type})
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Store className="h-4 w-4 ml-2 text-gray-400" />
                  <span className="font-medium ml-1">التطبيق على:</span> {offer.target}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <CalendarClock className="h-4 w-4 ml-2 text-gray-400" />
                  <span className="font-medium ml-1">تاريخ الانتهاء:</span>{' '}
                  <span dir="ltr">{offer.endAt ? offer.endAt.slice(0, 10) : '-'}</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex justify-between items-center gap-2">
                <div className="text-sm text-gray-500">
                  استخدامات: <span className="font-bold text-gray-900">{offer.usageCount}</span>
                </div>
                <div className="flex gap-2 flex-wrap justify-end">
                  {(offer.status === 'DRAFT' || offer.status === 'REJECTED') && (
                    <button
                      className="text-xs rounded-md bg-indigo-50 text-indigo-700 px-2 py-1 inline-flex items-center gap-1"
                      onClick={() => startEdit(offer)}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      تعديل
                    </button>
                  )}
                  {offer.status === 'DRAFT' && (
                    <button
                      className="text-xs rounded-md bg-indigo-50 text-indigo-700 px-2 py-1 disabled:opacity-60"
                      disabled={busyId === offer.id}
                      onClick={() => void submitForApproval(offer.id)}
                    >
                      {busyId === offer.id ? '...' : 'إرسال للاعتماد'}
                    </button>
                  )}
                  {(offer.status === 'DRAFT' || offer.status === 'REJECTED') && (
                    <button
                      className="text-xs rounded-md bg-red-50 text-red-700 px-2 py-1 inline-flex items-center gap-1 disabled:opacity-60"
                      disabled={busyId === offer.id}
                      onClick={() => void removeOffer(offer)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      حذف
                    </button>
                  )}
                  {offer.status === 'PENDING_APPROVAL' && isAdminRole(user?.role) && (
                    <>
                      <button
                        className="text-xs rounded-md bg-green-50 text-green-700 px-2 py-1 disabled:opacity-60"
                        disabled={busyId === offer.id}
                        onClick={() => void approve(offer.id)}
                      >
                        {busyId === offer.id ? '...' : 'اعتماد'}
                      </button>
                      <button
                        className="text-xs rounded-md bg-red-50 text-red-700 px-2 py-1 disabled:opacity-60"
                        disabled={busyId === offer.id}
                        onClick={() => void reject(offer.id)}
                      >
                        رفض
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
          {!loading && offers.length === 0 && (
            <div className="col-span-full bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center text-gray-500">
              لا توجد عروض حالياً.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
