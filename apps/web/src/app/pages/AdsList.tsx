import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Edit2,
  Eye,
  Link as LinkIcon,
  Loader2,
  Megaphone,
  MousePointerClick,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { adsApi, approvalsApi, restaurantsApi } from '@/app/lib/api';
import { useAuth } from '@/app/auth/AuthContext';
import type { AdCampaign, CreateAdInput, Restaurant } from '@/app/types';

function statusLabel(status: AdCampaign['status']) {
  const map: Record<AdCampaign['status'], string> = {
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

const DEFAULT_FORM: CreateAdInput = {
  title: '',
  type: 'بانر إعلاني',
  placement: '',
  sponsor: '',
};

export function AdsList() {
  const { user } = useAuth();
  const isManager = user?.role === 'RESTAURANT_MANAGER';
  const [searchTerm, setSearchTerm] = useState('');
  const [ads, setAds] = useState<AdCampaign[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [createForm, setCreateForm] = useState<CreateAdInput>(DEFAULT_FORM);
  const [editingAdId, setEditingAdId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);

  const canChooseGlobal = useMemo(() => !isManager, [isManager]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadAds(searchTerm);
    }, 350);
    return () => clearTimeout(id);
  }, [searchTerm]);

  useEffect(() => {
    void loadAds('');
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
          sponsor: prev.sponsor || data.data[0].name,
        }));
      }
    } catch {
      // no-op
    }
  }

  async function loadAds(q: string) {
    setLoading(true);
    setError('');
    try {
      const response = await adsApi.list({ page: 1, limit: 30, q });
      setAds(response.data);
    } catch {
      setError('تعذر تحميل الحملات الإعلانية.');
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setEditingAdId(null);
    setCreateForm((prev) => ({
      ...DEFAULT_FORM,
      restaurantId: isManager ? prev.restaurantId : undefined,
      sponsor: isManager ? prev.sponsor : '',
    }));
  }

  function startCreate() {
    resetForm();
    setShowForm((prev) => !prev);
  }

  function startEdit(ad: AdCampaign) {
    setEditingAdId(ad.id);
    setCreateForm({
      title: ad.title,
      type: ad.type,
      placement: ad.placement,
      sponsor: ad.sponsor,
      restaurantId: ad.restaurantId ?? (isManager ? restaurants[0]?.id : undefined),
      startAt: toDateInput(ad.startAt),
      endAt: toDateInput(ad.endAt),
    });
    setShowForm(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const payload: CreateAdInput = { ...createForm };
      if (!payload.restaurantId) {
        delete payload.restaurantId;
      }

      if (isManager && !payload.restaurantId) {
        setError('مدير المطعم يجب أن يحدد مطعماً للحملة.');
        return;
      }

      if (editingAdId) {
        await adsApi.update(editingAdId, payload);
      } else {
        await adsApi.create(payload);
      }
      setShowForm(false);
      resetForm();
      await loadAds(searchTerm);
    } catch {
      setError(editingAdId ? 'تعذر تحديث الإعلان.' : 'تعذر إنشاء الإعلان.');
    } finally {
      setSaving(false);
    }
  }

  async function submitForApproval(id: number) {
    setBusyId(id);
    try {
      await adsApi.submit(id);
      await loadAds(searchTerm);
    } catch {
      setError('تعذر إرسال الإعلان للاعتماد.');
    } finally {
      setBusyId(null);
    }
  }

  async function approve(id: number) {
    setBusyId(id);
    try {
      await approvalsApi.approve('AD', id);
      await loadAds(searchTerm);
    } catch {
      setError('تعذر اعتماد الإعلان.');
    } finally {
      setBusyId(null);
    }
  }

  async function reject(id: number) {
    const reason = window.prompt('سبب الرفض') ?? '';
    if (!reason.trim()) return;
    setBusyId(id);
    try {
      await approvalsApi.reject('AD', id, reason);
      await loadAds(searchTerm);
    } catch {
      setError('تعذر رفض الإعلان.');
    } finally {
      setBusyId(null);
    }
  }

  async function removeAd(ad: AdCampaign) {
    const ok = window.confirm(`تأكيد حذف الحملة "${ad.title}"؟`);
    if (!ok) return;

    setBusyId(ad.id);
    try {
      await adsApi.remove(ad.id);
      await loadAds(searchTerm);
    } catch {
      setError('تعذر حذف الحملة.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">الإعلانات وبرامج التسويق بالعمولة</h1>
          <p className="mt-1 text-sm text-gray-500">إدارة البنرات الإعلانية وترويج المطاعم وروابط الأفلييت.</p>
        </div>
        <button
          onClick={startCreate}
          className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="-mr-1 ml-2 h-5 w-5" />
          {showForm && !editingAdId ? 'إغلاق' : 'إعلان جديد'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={submitForm} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            value={createForm.title}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, title: e.target.value }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="اسم الحملة"
            required
          />
          <input
            value={createForm.type}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, type: e.target.value }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="نوع الإعلان"
            required
          />
          <input
            value={createForm.placement}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, placement: e.target.value }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="مكان الظهور"
            required
          />
          <input
            value={createForm.sponsor}
            onChange={(e) => setCreateForm((prev) => ({ ...prev, sponsor: e.target.value }))}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="الراعي"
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
                sponsor: value === 0 ? prev.sponsor : (selectedRestaurant?.name ?? prev.sponsor),
              }));
            }}
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            {canChooseGlobal && <option value={0}>إعلان عام</option>}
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
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editingAdId ? 'تحديث' : 'حفظ'}
            </button>
            {editingAdId && (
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
            placeholder="ابحث باسم الحملة..."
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

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3.5 pr-4 pl-3 text-sm font-semibold text-gray-900 sm:pr-6">اسم الحملة / الإعلان</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">النوع والمكان</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">المعلن / الراعي</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">أداء الحملة</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">الحالة</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">الإجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {loading && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-sm text-gray-500">
                    جارٍ تحميل الحملات...
                  </td>
                </tr>
              )}
              {!loading &&
                ads.map((ad) => (
                  <tr key={ad.id} className="hover:bg-gray-50 transition-colors">
                    <td className="whitespace-nowrap py-4 pr-4 pl-3 sm:pr-6">
                      <div className="font-medium text-gray-900">{ad.title}</div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center gap-1 text-indigo-600">
                          {ad.type.toLowerCase().includes('affiliate') ? <LinkIcon className="h-3 w-3" /> : <Megaphone className="h-3 w-3" />}
                          {ad.type}
                        </span>
                        <span className="text-xs">{ad.placement}</span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-900 font-medium">{ad.sponsor}</td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center" title="المشاهدات">
                          <Eye className="h-4 w-4 text-gray-400 mb-1" />
                          <span className="text-xs font-bold" dir="ltr">{ad.impressions}</span>
                        </div>
                        <div className="flex flex-col items-center" title="النقرات">
                          <MousePointerClick className="h-4 w-4 text-gray-400 mb-1" />
                          <span className="text-xs font-bold" dir="ltr">{ad.clicks}</span>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <span className="inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset bg-gray-50 text-gray-700 ring-gray-600/20">
                        <Activity className="h-3 w-3 ml-1" />
                        {statusLabel(ad.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <div className="flex gap-2 flex-wrap justify-end">
                        {(ad.status === 'DRAFT' || ad.status === 'REJECTED') && (
                          <button
                            className="text-xs rounded-md bg-indigo-50 text-indigo-700 px-2 py-1 inline-flex items-center gap-1"
                            onClick={() => startEdit(ad)}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            تعديل
                          </button>
                        )}
                        {ad.status === 'DRAFT' && (
                          <button
                            className="text-xs rounded-md bg-indigo-50 text-indigo-700 px-2 py-1 disabled:opacity-60"
                            disabled={busyId === ad.id}
                            onClick={() => void submitForApproval(ad.id)}
                          >
                            {busyId === ad.id ? '...' : 'إرسال'}
                          </button>
                        )}
                        {(ad.status === 'DRAFT' || ad.status === 'REJECTED') && (
                          <button
                            className="text-xs rounded-md bg-red-50 text-red-700 px-2 py-1 inline-flex items-center gap-1 disabled:opacity-60"
                            disabled={busyId === ad.id}
                            onClick={() => void removeAd(ad)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            حذف
                          </button>
                        )}
                        {ad.status === 'PENDING_APPROVAL' && isAdminRole(user?.role) && (
                          <>
                            <button
                              className="text-xs rounded-md bg-green-50 text-green-700 px-2 py-1 disabled:opacity-60"
                              disabled={busyId === ad.id}
                              onClick={() => void approve(ad.id)}
                            >
                              {busyId === ad.id ? '...' : 'اعتماد'}
                            </button>
                            <button
                              className="text-xs rounded-md bg-red-50 text-red-700 px-2 py-1 disabled:opacity-60"
                              disabled={busyId === ad.id}
                              onClick={() => void reject(ad.id)}
                            >
                              رفض
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              {!loading && ads.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-sm text-gray-500">
                    لا توجد حملات حالياً.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
