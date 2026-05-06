import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  FileDown,
  FileUp,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  menuItemsApi,
  restaurantsApi,
} from '@/app/lib/api';
import { getApiErrorMessage } from '@/app/lib/http-error';
import type {
  CreateMenuItemInput,
  DayOfWeek,
  MenuItem,
  MenuItemAvailability,
  MenuItemBulkInput,
  MenuItemExtraGroup,
  MenuItemVariant,
  Restaurant,
} from '@/app/types';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1';
const API_ORIGIN = new URL(API_BASE_URL).origin;

function mediaUrl(path?: string | null) {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_ORIGIN}${path}`;
}

function parseOptionalNumber(value: string): number | undefined {
  if (value.trim() === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

const DAY_OPTIONS: Array<{ value: DayOfWeek; label: string }> = [
  { value: 'SUNDAY', label: 'الأحد' },
  { value: 'MONDAY', label: 'الإثنين' },
  { value: 'TUESDAY', label: 'الثلاثاء' },
  { value: 'WEDNESDAY', label: 'الأربعاء' },
  { value: 'THURSDAY', label: 'الخميس' },
  { value: 'FRIDAY', label: 'الجمعة' },
  { value: 'SATURDAY', label: 'السبت' },
];

const EMPTY_VARIANT: MenuItemVariant = {
  name: '',
  priceDelta: 0,
  isDefault: false,
};

const EMPTY_EXTRA_GROUP: MenuItemExtraGroup = {
  name: '',
  required: false,
  minSelect: 0,
  maxSelect: 1,
  options: [{ name: '', priceDelta: 0, isActive: true }],
};

const EMPTY_SLOT: MenuItemAvailability = {
  dayOfWeek: 'SUNDAY',
  startTime: '09:00',
  endTime: '18:00',
};

const DEFAULT_FORM: CreateMenuItemInput = {
  restaurantId: 0,
  name: '',
  category: '',
  description: '',
  price: 0,
  rating: 0,
  status: 'AVAILABLE',
  sortOrder: 0,
  stockQty: 10,
  lowStockThreshold: 3,
  variants: [],
  extraGroups: [],
  availabilities: [],
};

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}

function cloneExtraGroupTemplate(): MenuItemExtraGroup {
  return {
    name: EMPTY_EXTRA_GROUP.name,
    required: EMPTY_EXTRA_GROUP.required,
    minSelect: EMPTY_EXTRA_GROUP.minSelect,
    maxSelect: EMPTY_EXTRA_GROUP.maxSelect,
    options: EMPTY_EXTRA_GROUP.options.map((option) => ({ ...option })),
  };
}

export function MenusList() {
  const [selectedRestaurant, setSelectedRestaurant] = useState<number | 'all'>('all');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState<CreateMenuItemInput>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [editForm, setEditForm] = useState<CreateMenuItemInput>(DEFAULT_FORM);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [createMediaFiles, setCreateMediaFiles] = useState<File[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkForm, setBulkForm] = useState<MenuItemBulkInput>({
    ids: [],
    action: 'SET_STATUS',
    status: 'AVAILABLE',
  });
  const [analytics, setAnalytics] = useState<{
    totals: { items: number; avgPrice: number; outOfStock: number; lowStock: number; scheduled: number };
    byCategory: Array<{ name: string; count: number }>;
  } | null>(null);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const canCreate = useMemo(() => restaurants.length > 0, [restaurants.length]);
  const orderedItems = useMemo(
    () => [...items].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [items],
  );

  useEffect(() => {
    void loadRestaurants();
  }, []);

  useEffect(() => {
    void Promise.all([loadMenuItems(), loadAnalytics()]);
  }, [selectedRestaurant]);

  async function loadRestaurants() {
    try {
      const response = await restaurantsApi.list({ page: 1, limit: 200 });
      setRestaurants(response.data);
      if (response.data.length > 0) {
        setCreateForm((prev) => ({
          ...prev,
          restaurantId: prev.restaurantId || response.data[0].id,
        }));
      }
    } catch {
      setError('تعذر تحميل قائمة المطاعم/الكافيهات.');
    }
  }

  async function loadMenuItems() {
    setLoading(true);
    setError('');
    try {
      const response = await menuItemsApi.list({
        page: 1,
        limit: 200,
        restaurantId: selectedRestaurant === 'all' ? undefined : selectedRestaurant,
      });
      setItems(response.data);
      setSelectedIds([]);
    } catch {
      setError('تعذر تحميل عناصر المنيو.');
    } finally {
      setLoading(false);
    }
  }

  async function loadAnalytics() {
    try {
      const response = await menuItemsApi.analytics(
        selectedRestaurant === 'all' ? undefined : selectedRestaurant,
      );
      setAnalytics(response);
    } catch {
      setAnalytics(null);
    }
  }

  function updateFormVariant(
    mode: 'create' | 'edit',
    index: number,
    field: keyof MenuItemVariant,
    value: string | number | boolean,
  ) {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => {
      const variants = [...(prev.variants ?? [])];
      variants[index] = { ...variants[index], [field]: value };
      return { ...prev, variants };
    });
  }

  function addVariant(mode: 'create' | 'edit') {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => ({ ...prev, variants: [...(prev.variants ?? []), { ...EMPTY_VARIANT }] }));
  }

  function removeVariant(mode: 'create' | 'edit', index: number) {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => ({
      ...prev,
      variants: (prev.variants ?? []).filter((_, i) => i !== index),
    }));
  }

  function addSlot(mode: 'create' | 'edit') {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => ({
      ...prev,
      availabilities: [...(prev.availabilities ?? []), { ...EMPTY_SLOT }],
    }));
  }

  function updateSlot(
    mode: 'create' | 'edit',
    index: number,
    field: keyof MenuItemAvailability,
    value: string,
  ) {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => {
      const slots = [...(prev.availabilities ?? [])];
      slots[index] = { ...slots[index], [field]: value };
      return { ...prev, availabilities: slots };
    });
  }

  function removeSlot(mode: 'create' | 'edit', index: number) {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => ({
      ...prev,
      availabilities: (prev.availabilities ?? []).filter((_, i) => i !== index),
    }));
  }

  function addExtraGroup(mode: 'create' | 'edit') {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => ({
      ...prev,
      extraGroups: [...(prev.extraGroups ?? []), cloneExtraGroupTemplate()],
    }));
  }

  function updateExtraGroup(
    mode: 'create' | 'edit',
    index: number,
    field: keyof Omit<MenuItemExtraGroup, 'options'>,
    value: string | number | boolean,
  ) {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => {
      const groups = [...(prev.extraGroups ?? [])];
      groups[index] = { ...groups[index], [field]: value };
      return { ...prev, extraGroups: groups };
    });
  }

  function addExtraOption(mode: 'create' | 'edit', groupIndex: number) {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => {
      const groups = [...(prev.extraGroups ?? [])];
      const group = groups[groupIndex];
      groups[groupIndex] = {
        ...group,
        options: [...group.options, { name: '', priceDelta: 0, isActive: true }],
      };
      return { ...prev, extraGroups: groups };
    });
  }

  function updateExtraOption(
    mode: 'create' | 'edit',
    groupIndex: number,
    optionIndex: number,
    field: 'name' | 'priceDelta',
    value: string | number,
  ) {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => {
      const groups = [...(prev.extraGroups ?? [])];
      const group = groups[groupIndex];
      const options = [...group.options];
      options[optionIndex] = { ...options[optionIndex], [field]: value };
      groups[groupIndex] = { ...group, options };
      return { ...prev, extraGroups: groups };
    });
  }

  function removeExtraOption(mode: 'create' | 'edit', groupIndex: number, optionIndex: number) {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => {
      const groups = [...(prev.extraGroups ?? [])];
      const group = groups[groupIndex];
      groups[groupIndex] = {
        ...group,
        options: group.options.filter((_, idx) => idx !== optionIndex),
      };
      return { ...prev, extraGroups: groups };
    });
  }

  function removeExtraGroup(mode: 'create' | 'edit', groupIndex: number) {
    const setter = mode === 'create' ? setCreateForm : setEditForm;
    setter((prev) => ({
      ...prev,
      extraGroups: (prev.extraGroups ?? []).filter((_, idx) => idx !== groupIndex),
    }));
  }

  function sanitizeForm(form: CreateMenuItemInput): CreateMenuItemInput {
    return {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      description: form.description?.trim(),
      variants: (form.variants ?? []).filter((v) => v.name.trim()),
      extraGroups: (form.extraGroups ?? [])
        .filter((g) => g.name.trim())
        .map((group) => ({
          ...group,
          name: group.name.trim(),
          options: group.options.filter((option) => option.name.trim()),
        })),
      availabilities: (form.availabilities ?? []).filter(
        (slot) => slot.startTime && slot.endTime,
      ),
    };
  }

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    if (!createForm.restaurantId) return;

    setSaving(true);
    setError('');
    setMessage('');
    try {
      const created = await menuItemsApi.create(sanitizeForm(createForm));
      if (createMediaFiles.length > 0) {
        await menuItemsApi.uploadMedia(created.id, createMediaFiles);
      }
      setShowCreate(false);
      setCreateMediaFiles([]);
      setCreateForm((prev) => ({
        ...DEFAULT_FORM,
        restaurantId: prev.restaurantId,
      }));
      setMessage('تم إضافة الصنف بنجاح.');
      await Promise.all([loadMenuItems(), loadAnalytics()]);
    } catch (error) {
      setError(getApiErrorMessage(error, 'تعذر إضافة الصنف. تأكد من البيانات وعدم تكرار الاسم.'));
    } finally {
      setSaving(false);
    }
  }

  function openEdit(item: MenuItem) {
    setEditingItem(item);
    setMediaFiles([]);
    setEditForm({
      restaurantId: item.restaurantId,
      name: item.name,
      category: item.category,
      description: item.description ?? '',
      price: Number(item.price),
      rating: item.rating ?? 0,
      status: item.status,
      sortOrder: item.sortOrder ?? 0,
      stockQty: item.stockQty ?? undefined,
      lowStockThreshold: item.lowStockThreshold ?? undefined,
      variants: item.variants ?? [],
      extraGroups: item.extraGroups ?? [],
      availabilities: item.availabilities ?? [],
    });
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem) return;

    setSavingEdit(true);
    setError('');
    setMessage('');
    try {
      await menuItemsApi.update(editingItem.id, sanitizeForm(editForm));
      if (mediaFiles.length > 0) {
        setUploading(true);
        await menuItemsApi.uploadMedia(editingItem.id, mediaFiles);
      }
      setEditingItem(null);
      setMediaFiles([]);
      setMessage('تم تحديث الصنف بنجاح.');
      await Promise.all([loadMenuItems(), loadAnalytics()]);
    } catch (error) {
      setError(getApiErrorMessage(error, 'تعذر تحديث الصنف.'));
    } finally {
      setSavingEdit(false);
      setUploading(false);
    }
  }

  async function toggleStatus(item: MenuItem) {
    setBusyId(item.id);
    try {
      await menuItemsApi.update(item.id, {
        status: item.status === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE',
      });
      await Promise.all([loadMenuItems(), loadAnalytics()]);
    } catch (error) {
      setError(getApiErrorMessage(error, 'تعذر تحديث حالة الصنف.'));
    } finally {
      setBusyId(null);
    }
  }

  async function removeItem(item: MenuItem) {
    const ok = window.confirm(`تأكيد حذف الصنف "${item.name}"؟`);
    if (!ok) return;
    setBusyId(item.id);
    try {
      await menuItemsApi.remove(item.id);
      await Promise.all([loadMenuItems(), loadAnalytics()]);
    } catch (error) {
      setError(getApiErrorMessage(error, 'تعذر حذف الصنف.'));
    } finally {
      setBusyId(null);
    }
  }

  async function applyBulkAction() {
    if (selectedIds.length === 0) {
      setError('اختر عنصرًا واحدًا على الأقل.');
      return;
    }
    try {
      await menuItemsApi.bulkUpdate({ ...bulkForm, ids: selectedIds });
      setMessage('تم تنفيذ العملية الجماعية.');
      await Promise.all([loadMenuItems(), loadAnalytics()]);
    } catch (error) {
      setError(getApiErrorMessage(error, 'تعذر تنفيذ العملية الجماعية.'));
    }
  }

  async function moveItem(id: number, direction: 'up' | 'down') {
    if (selectedRestaurant === 'all') return;
    const list = [...orderedItems];
    const index = list.findIndex((item) => item.id === id);
    if (index < 0) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= list.length) return;
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;
    const ids = list.map((item) => item.id);
    try {
      await menuItemsApi.reorder(selectedRestaurant, ids);
      await loadMenuItems();
    } catch {
      setError('تعذر إعادة ترتيب الأصناف.');
    }
  }

  async function handleExport() {
    try {
      const blob = await menuItemsApi.exportExcel(
        selectedRestaurant === 'all' ? undefined : selectedRestaurant,
      );
      downloadBlob(blob, `menu-items-${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch {
      setError('تعذر تصدير ملف المنيو.');
    }
  }

  async function handleImport() {
    if (!importFile) {
      setError('اختر ملف Excel أولًا.');
      return;
    }
    try {
      const result = await menuItemsApi.importExcel(importFile);
      setMessage(`تم الاستيراد: ${result.created} عنصر. فشل: ${result.failed}.`);
      setImportFile(null);
      await Promise.all([loadMenuItems(), loadAnalytics()]);
    } catch (error) {
      setError(getApiErrorMessage(error, 'تعذر استيراد الملف.'));
    }
  }

  const allSelected = selectedIds.length > 0 && selectedIds.length === orderedItems.length;

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة القوائم (المنيو)</h1>
          <p className="mt-1 text-sm text-gray-500">إدارة كاملة للأصناف والمتغيرات والإضافات والمخزون.</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2 sm:mt-0">
          <button
            onClick={() => void handleExport()}
            className="inline-flex items-center rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <FileDown className="ml-2 h-4 w-4" />
            تصدير Excel
          </button>
          <button
            onClick={() => setShowCreate((prev) => !prev)}
            disabled={!canCreate}
            className="inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="-mr-1 ml-2 h-5 w-5" />
            إضافة صنف
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        <div className="rounded-lg border border-gray-100 bg-white p-3">
          <p className="text-xs text-gray-500">إجمالي الأصناف</p>
          <p className="mt-1 text-xl font-semibold">{analytics?.totals.items ?? 0}</p>
        </div>
        <div className="rounded-lg border border-gray-100 bg-white p-3">
          <p className="text-xs text-gray-500">متوسط السعر</p>
          <p className="mt-1 text-xl font-semibold">{analytics?.totals.avgPrice ?? 0} SAR</p>
        </div>
        <div className="rounded-lg border border-gray-100 bg-white p-3">
          <p className="text-xs text-gray-500">نفد المخزون</p>
          <p className="mt-1 text-xl font-semibold text-red-600">{analytics?.totals.outOfStock ?? 0}</p>
        </div>
        <div className="rounded-lg border border-gray-100 bg-white p-3">
          <p className="text-xs text-gray-500">مخزون منخفض</p>
          <p className="mt-1 text-xl font-semibold text-amber-600">{analytics?.totals.lowStock ?? 0}</p>
        </div>
        <div className="rounded-lg border border-gray-100 bg-white p-3">
          <p className="text-xs text-gray-500">أصناف بجدولة وقت</p>
          <p className="mt-1 text-xl font-semibold text-indigo-600">{analytics?.totals.scheduled ?? 0}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 grid grid-cols-1 gap-3 md:grid-cols-4">
        <div>
          <label className="text-xs text-gray-600">عرض منيو مطعم/كافيه</label>
          <select
            value={selectedRestaurant}
            onChange={(e) =>
              setSelectedRestaurant(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="all">الكل</option>
            {restaurants.map((restaurant) => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-600">استيراد Excel</label>
          <div className="mt-1 flex gap-2">
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={(event) => setImportFile(event.target.files?.[0] ?? null)}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-xs"
            />
            <button
              onClick={() => void handleImport()}
              className="inline-flex items-center rounded-md border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
            >
              <FileUp className="ml-1 h-3.5 w-3.5" />
              رفع
            </button>
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-600">إجراء جماعي</label>
          <select
            value={bulkForm.action}
            onChange={(e) =>
              setBulkForm((prev) => ({
                ...prev,
                action: e.target.value as MenuItemBulkInput['action'],
              }))
            }
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="SET_STATUS">تغيير الحالة</option>
            <option value="SET_CATEGORY">تغيير التصنيف</option>
            <option value="INCREASE_PRICE_PERCENT">زيادة السعر %</option>
            <option value="DECREASE_PRICE_PERCENT">تخفيض السعر %</option>
          </select>
        </div>
        <div className="flex items-end gap-2">
          {bulkForm.action === 'SET_STATUS' && (
            <select
              value={bulkForm.status}
              onChange={(e) =>
                setBulkForm((prev) => ({
                  ...prev,
                  status: e.target.value as 'AVAILABLE' | 'UNAVAILABLE',
                }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="AVAILABLE">متاح</option>
              <option value="UNAVAILABLE">غير متاح</option>
            </select>
          )}
          {bulkForm.action === 'SET_CATEGORY' && (
            <input
              value={bulkForm.category ?? ''}
              onChange={(e) =>
                setBulkForm((prev) => ({
                  ...prev,
                  category: e.target.value,
                }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="اسم التصنيف"
            />
          )}
          {(bulkForm.action === 'INCREASE_PRICE_PERCENT' ||
            bulkForm.action === 'DECREASE_PRICE_PERCENT') && (
            <input
              type="number"
              min={0}
              step="0.1"
              value={bulkForm.percent ?? 0}
              onChange={(e) =>
                setBulkForm((prev) => ({
                  ...prev,
                  percent: Number(e.target.value),
                }))
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="النسبة"
            />
          )}
          <button
            onClick={() => void applyBulkAction()}
            className="rounded-md bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            تطبيق
          </button>
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={createItem}
          className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-4"
        >
          <h3 className="text-sm font-semibold text-gray-900">إضافة صنف جديد</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={createForm.restaurantId}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, restaurantId: Number(e.target.value) }))
              }
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              {restaurants.map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
            <input
              value={createForm.name}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, name: e.target.value }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="اسم الصنف"
              required
            />
            <input
              value={createForm.category}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, category: e.target.value }))}
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="التصنيف"
              required
            />
            <input
              value={createForm.description ?? ''}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className="rounded-md border border-gray-300 px-3 py-2 text-sm sm:col-span-3"
              placeholder="وصف الصنف"
            />
            <input
              type="number"
              min={0}
              step="0.01"
              value={createForm.price}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, price: Number(e.target.value) }))
              }
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="السعر"
              required
            />
            <input
              type="number"
              min={0}
              max={5}
              step="0.1"
              value={createForm.rating ?? 0}
              onChange={(e) =>
                setCreateForm((prev) => ({ ...prev, rating: Number(e.target.value) }))
              }
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="Item rating (0-5)"
            />
            <input
              type="number"
              min={0}
              value={createForm.stockQty ?? ''}
              onChange={(e) =>
                setCreateForm((prev) => ({
                  ...prev,
                  stockQty: parseOptionalNumber(e.target.value),
                }))
              }
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="الكمية"
            />
            <input
              type="number"
              min={0}
              value={createForm.lowStockThreshold ?? ''}
              onChange={(e) =>
                setCreateForm((prev) => ({
                  ...prev,
                  lowStockThreshold: parseOptionalNumber(e.target.value),
                }))
              }
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
              placeholder="حد التنبيه"
            />
          </div>

          <div className="rounded-lg border border-gray-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-gray-800">خيارات الحجم والسعر</p>
              <button
                type="button"
                onClick={() => addVariant('create')}
                className="rounded border border-gray-300 px-2 py-1 text-xs"
              >
                إضافة
              </button>
            </div>
            {(createForm.variants ?? []).map((variant, index) => (
              <div key={`c-variant-${index}`} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <input
                  value={variant.name}
                  onChange={(e) => updateFormVariant('create', index, 'name', e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                  placeholder="اسم المتغير"
                />
                <input
                  type="number"
                  step="0.01"
                  value={variant.priceDelta}
                  onChange={(e) =>
                    updateFormVariant('create', index, 'priceDelta', Number(e.target.value))
                  }
                  className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                  placeholder="فرق السعر"
                />
                <label className="inline-flex items-center gap-2 text-xs text-gray-700">
                  <input
                    type="checkbox"
                    checked={Boolean(variant.isDefault)}
                    onChange={(e) =>
                      updateFormVariant('create', index, 'isDefault', e.target.checked)
                    }
                  />
                  افتراضي
                </label>
                <button
                  type="button"
                  onClick={() => removeVariant('create', index)}
                  className="rounded-md border border-red-200 px-2 py-2 text-xs text-red-700"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-gray-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-gray-800">إضافات اختيارية</p>
              <button
                type="button"
                onClick={() => addExtraGroup('create')}
                className="rounded border border-gray-300 px-2 py-1 text-xs"
              >
                إضافة مجموعة
              </button>
            </div>
            {(createForm.extraGroups ?? []).map((group, groupIndex) => (
              <div key={`c-group-${groupIndex}`} className="rounded border border-gray-100 p-2 space-y-2">
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                  <input
                    value={group.name}
                    onChange={(e) =>
                      updateExtraGroup('create', groupIndex, 'name', e.target.value)
                    }
                    className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                    placeholder="اسم المجموعة"
                  />
                  <input
                    type="number"
                    min={0}
                    value={group.minSelect ?? 0}
                    onChange={(e) =>
                      updateExtraGroup('create', groupIndex, 'minSelect', Number(e.target.value))
                    }
                    className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                    placeholder="أقل اختيار"
                  />
                  <input
                    type="number"
                    min={1}
                    value={group.maxSelect ?? 1}
                    onChange={(e) =>
                      updateExtraGroup('create', groupIndex, 'maxSelect', Number(e.target.value))
                    }
                    className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                    placeholder="أقصى اختيار"
                  />
                  <label className="inline-flex items-center gap-2 text-xs text-gray-700">
                    <input
                      type="checkbox"
                      checked={Boolean(group.required)}
                      onChange={(e) =>
                        updateExtraGroup('create', groupIndex, 'required', e.target.checked)
                      }
                    />
                    إجباري
                  </label>
                  <button
                    type="button"
                    onClick={() => removeExtraGroup('create', groupIndex)}
                    className="rounded-md border border-red-200 px-2 py-2 text-xs text-red-700"
                  >
                    حذف المجموعة
                  </button>
                </div>
                {group.options.map((option, optionIndex) => (
                  <div key={`c-option-${groupIndex}-${optionIndex}`} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                    <input
                      value={option.name}
                      onChange={(e) =>
                        updateExtraOption('create', groupIndex, optionIndex, 'name', e.target.value)
                      }
                      className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                      placeholder="اسم الإضافة"
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={option.priceDelta}
                      onChange={(e) =>
                        updateExtraOption(
                          'create',
                          groupIndex,
                          optionIndex,
                          'priceDelta',
                          Number(e.target.value),
                        )
                      }
                      className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                      placeholder="فرق السعر"
                    />
                    <button
                      type="button"
                      onClick={() => addExtraOption('create', groupIndex)}
                      className="rounded-md border border-gray-300 px-2 py-2 text-xs text-gray-700"
                    >
                      إضافة خيار
                    </button>
                    <button
                      type="button"
                      onClick={() => removeExtraOption('create', groupIndex, optionIndex)}
                      className="rounded-md border border-red-200 px-2 py-2 text-xs text-red-700"
                    >
                      حذف خيار
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-gray-200 p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-gray-800">مواعيد التوفر</p>
              <button
                type="button"
                onClick={() => addSlot('create')}
                className="rounded border border-gray-300 px-2 py-1 text-xs"
              >
                إضافة فترة
              </button>
            </div>
            {(createForm.availabilities ?? []).map((slot, index) => (
              <div key={`c-slot-${index}`} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                <select
                  value={slot.dayOfWeek}
                  onChange={(e) => updateSlot('create', index, 'dayOfWeek', e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                >
                  {DAY_OPTIONS.map((day) => (
                    <option key={day.value} value={day.value}>
                      {day.label}
                    </option>
                  ))}
                </select>
                <input
                  type="time"
                  value={slot.startTime}
                  onChange={(e) => updateSlot('create', index, 'startTime', e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                />
                <input
                  type="time"
                  value={slot.endTime}
                  onChange={(e) => updateSlot('create', index, 'endTime', e.target.value)}
                  className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => removeSlot('create', index)}
                  className="rounded-md border border-red-200 px-2 py-2 text-xs text-red-700"
                >
                  حذف
                </button>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-gray-200 p-3 space-y-2">
            <p className="text-xs font-semibold text-gray-800">Item images</p>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => setCreateMediaFiles(Array.from(event.target.files ?? []))}
              className="block rounded-md border border-gray-300 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowCreate(false);
                setCreateMediaFiles([]);
              }}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'حفظ الصنف'}
            </button>
          </div>
        </form>
      )}

      {editingItem && (
        <form
          onSubmit={saveEdit}
          className="bg-indigo-50 rounded-xl border border-indigo-100 shadow-sm p-4 space-y-4"
        >
          <h3 className="text-sm font-semibold text-gray-900">تعديل الصنف: {editingItem.name}</h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              value={editForm.name ?? ''}
              onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              className="rounded-md border border-indigo-200 px-3 py-2 text-sm"
              placeholder="اسم الصنف"
              required
            />
            <input
              value={editForm.category ?? ''}
              onChange={(e) => setEditForm((prev) => ({ ...prev, category: e.target.value }))}
              className="rounded-md border border-indigo-200 px-3 py-2 text-sm"
              placeholder="التصنيف"
              required
            />
            <input
              type="number"
              min={0}
              step="0.01"
              value={editForm.price}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, price: Number(e.target.value) }))
              }
              className="rounded-md border border-indigo-200 px-3 py-2 text-sm"
              placeholder="السعر"
              required
            />
            <input
              type="number"
              min={0}
              max={5}
              step="0.1"
              value={editForm.rating ?? 0}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, rating: Number(e.target.value) }))
              }
              className="rounded-md border border-indigo-200 px-3 py-2 text-sm"
              placeholder="Item rating (0-5)"
            />
            <select
              value={editForm.status ?? 'AVAILABLE'}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  status: e.target.value as 'AVAILABLE' | 'UNAVAILABLE',
                }))
              }
              className="rounded-md border border-indigo-200 px-3 py-2 text-sm"
            >
              <option value="AVAILABLE">متاح</option>
              <option value="UNAVAILABLE">غير متاح</option>
            </select>
            <input
              value={editForm.description ?? ''}
              onChange={(e) =>
                setEditForm((prev) => ({ ...prev, description: e.target.value }))
              }
              className="rounded-md border border-indigo-200 px-3 py-2 text-sm sm:col-span-2"
              placeholder="الوصف"
            />
            <input
              type="number"
              min={0}
              value={editForm.stockQty ?? ''}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  stockQty: parseOptionalNumber(e.target.value),
                }))
              }
              className="rounded-md border border-indigo-200 px-3 py-2 text-sm"
              placeholder="الكمية"
            />
            <input
              type="number"
              min={0}
              value={editForm.lowStockThreshold ?? ''}
              onChange={(e) =>
                setEditForm((prev) => ({
                  ...prev,
                  lowStockThreshold: parseOptionalNumber(e.target.value),
                }))
              }
              className="rounded-md border border-indigo-200 px-3 py-2 text-sm"
              placeholder="حد التنبيه"
            />
          </div>

          <div className="rounded-lg border border-indigo-100 bg-white p-3">
            <div className="rounded-lg border border-gray-200 p-3 space-y-2 mb-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-800">خيارات الحجم والسعر</p>
                <button
                  type="button"
                  onClick={() => addVariant('edit')}
                  className="rounded border border-gray-300 px-2 py-1 text-xs"
                >
                  إضافة
                </button>
              </div>
              {(editForm.variants ?? []).map((variant, index) => (
                <div key={`e-variant-${index}`} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <input
                    value={variant.name}
                    onChange={(e) => updateFormVariant('edit', index, 'name', e.target.value)}
                    className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                    placeholder="اسم المتغير"
                  />
                  <input
                    type="number"
                    step="0.01"
                    value={variant.priceDelta}
                    onChange={(e) =>
                      updateFormVariant('edit', index, 'priceDelta', Number(e.target.value))
                    }
                    className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                    placeholder="فرق السعر"
                  />
                  <label className="inline-flex items-center gap-2 text-xs text-gray-700">
                    <input
                      type="checkbox"
                      checked={Boolean(variant.isDefault)}
                      onChange={(e) =>
                        updateFormVariant('edit', index, 'isDefault', e.target.checked)
                      }
                    />
                    افتراضي
                  </label>
                  <button
                    type="button"
                    onClick={() => removeVariant('edit', index)}
                    className="rounded-md border border-red-200 px-2 py-2 text-xs text-red-700"
                  >
                    حذف
                  </button>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-gray-200 p-3 space-y-2 mb-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-800">إضافات اختيارية</p>
                <button
                  type="button"
                  onClick={() => addExtraGroup('edit')}
                  className="rounded border border-gray-300 px-2 py-1 text-xs"
                >
                  إضافة مجموعة
                </button>
              </div>
              {(editForm.extraGroups ?? []).map((group, groupIndex) => (
                <div key={`e-group-${groupIndex}`} className="rounded border border-gray-100 p-2 space-y-2">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-5">
                    <input
                      value={group.name}
                      onChange={(e) =>
                        updateExtraGroup('edit', groupIndex, 'name', e.target.value)
                      }
                      className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                      placeholder="اسم المجموعة"
                    />
                    <input
                      type="number"
                      min={0}
                      value={group.minSelect ?? 0}
                      onChange={(e) =>
                        updateExtraGroup('edit', groupIndex, 'minSelect', Number(e.target.value))
                      }
                      className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                      placeholder="أقل اختيار"
                    />
                    <input
                      type="number"
                      min={1}
                      value={group.maxSelect ?? 1}
                      onChange={(e) =>
                        updateExtraGroup('edit', groupIndex, 'maxSelect', Number(e.target.value))
                      }
                      className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                      placeholder="أقصى اختيار"
                    />
                    <label className="inline-flex items-center gap-2 text-xs text-gray-700">
                      <input
                        type="checkbox"
                        checked={Boolean(group.required)}
                        onChange={(e) =>
                          updateExtraGroup('edit', groupIndex, 'required', e.target.checked)
                        }
                      />
                      إجباري
                    </label>
                    <button
                      type="button"
                      onClick={() => removeExtraGroup('edit', groupIndex)}
                      className="rounded-md border border-red-200 px-2 py-2 text-xs text-red-700"
                    >
                      حذف المجموعة
                    </button>
                  </div>
                  {group.options.map((option, optionIndex) => (
                    <div key={`e-option-${groupIndex}-${optionIndex}`} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                      <input
                        value={option.name}
                        onChange={(e) =>
                          updateExtraOption('edit', groupIndex, optionIndex, 'name', e.target.value)
                        }
                        className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                        placeholder="اسم الإضافة"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={option.priceDelta}
                        onChange={(e) =>
                          updateExtraOption(
                            'edit',
                            groupIndex,
                            optionIndex,
                            'priceDelta',
                            Number(e.target.value),
                          )
                        }
                        className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                        placeholder="فرق السعر"
                      />
                      <button
                        type="button"
                        onClick={() => addExtraOption('edit', groupIndex)}
                        className="rounded-md border border-gray-300 px-2 py-2 text-xs text-gray-700"
                      >
                        إضافة خيار
                      </button>
                      <button
                        type="button"
                        onClick={() => removeExtraOption('edit', groupIndex, optionIndex)}
                        className="rounded-md border border-red-200 px-2 py-2 text-xs text-red-700"
                      >
                        حذف خيار
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-gray-200 p-3 space-y-2 mb-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-gray-800">مواعيد التوفر</p>
                <button
                  type="button"
                  onClick={() => addSlot('edit')}
                  className="rounded border border-gray-300 px-2 py-1 text-xs"
                >
                  إضافة فترة
                </button>
              </div>
              {(editForm.availabilities ?? []).map((slot, index) => (
                <div key={`e-slot-${index}`} className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                  <select
                    value={slot.dayOfWeek}
                    onChange={(e) => updateSlot('edit', index, 'dayOfWeek', e.target.value)}
                    className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                  >
                    {DAY_OPTIONS.map((day) => (
                      <option key={day.value} value={day.value}>
                        {day.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="time"
                    value={slot.startTime}
                    onChange={(e) => updateSlot('edit', index, 'startTime', e.target.value)}
                    className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                  />
                  <input
                    type="time"
                    value={slot.endTime}
                    onChange={(e) => updateSlot('edit', index, 'endTime', e.target.value)}
                    className="rounded-md border border-gray-300 px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => removeSlot('edit', index)}
                    className="rounded-md border border-red-200 px-2 py-2 text-xs text-red-700"
                  >
                    حذف
                  </button>
                </div>
              ))}
            </div>

            <p className="text-xs font-semibold text-gray-700 mb-2">صور الصنف</p>
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => setMediaFiles(Array.from(event.target.files ?? []))}
                className="block rounded-md border border-gray-300 px-3 py-2 text-xs"
              />
              {uploading && <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setMediaFiles([]);
              }}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {savingEdit ? <Loader2 className="h-4 w-4 animate-spin" /> : 'حفظ التعديل'}
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {message && (
        <div className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="py-3.5 pr-4 pl-3 text-sm font-semibold text-gray-900 sm:pr-6">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={(e) =>
                      setSelectedIds(e.target.checked ? orderedItems.map((item) => item.id) : [])
                    }
                  />
                </th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">الصنف</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">المطعم/الكافيه</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">التصنيف</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">السعر</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">Rating</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">الحالة</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">المخزون</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">الجدولة</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {loading && (
                <tr>
                  <td colSpan={10} className="py-6 text-center text-sm text-gray-500">
                    جاري تحميل العناصر...
                  </td>
                </tr>
              )}
              {!loading &&
                orderedItems.map((item, index) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="whitespace-nowrap py-4 pr-4 pl-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={(e) => {
                          setSelectedIds((prev) =>
                            e.target.checked
                              ? [...prev, item.id]
                              : prev.filter((currentId) => currentId !== item.id),
                          );
                        }}
                      />
                    </td>
                    <td className="whitespace-nowrap px-3 py-4">
                      <div className="flex items-center">
                        {mediaUrl(
                          item.media?.find((media) => media.isPrimary)?.url ?? item.media?.[0]?.url,
                        ) ? (
                          <img
                            src={
                              mediaUrl(
                                item.media?.find((media) => media.isPrimary)?.url ??
                                  item.media?.[0]?.url,
                              ) ?? undefined
                            }
                            alt={item.name}
                            className="h-10 w-10 flex-shrink-0 rounded-lg border border-gray-200 object-cover"
                          />
                        ) : (
                          <div className="h-10 w-10 flex-shrink-0 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200">
                            <ImageIcon className="h-5 w-5" />
                          </div>
                        )}
                        <div className="mr-3">
                          <div className="font-medium text-gray-900">{item.name}</div>
                          {item.variants && item.variants.length > 0 && (
                            <p className="text-[11px] text-gray-500">
                              {item.variants.length} متغير
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      {item.restaurantName ?? '-'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{item.category}</td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm font-bold text-gray-900" dir="ltr">
                      {item.price} SAR
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm font-semibold text-amber-700" dir="ltr">
                      {(item.rating ?? 0).toFixed(1)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                          item.computedStatus === 'AVAILABLE'
                            ? 'bg-green-50 text-green-700 ring-green-600/20'
                            : 'bg-red-50 text-red-700 ring-red-600/20'
                        }`}
                      >
                        {item.computedStatus === 'AVAILABLE' ? 'متاح' : 'غير متاح'}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-600">
                      {item.isOutOfStock ? 'نفد' : item.stockQty ?? '-'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-xs text-gray-600">
                      {item.availabilities?.length ? `${item.availabilities.length} فترة` : 'بدون'}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        {selectedRestaurant !== 'all' && (
                          <>
                            <button
                              onClick={() => void moveItem(item.id, 'up')}
                              disabled={index === 0}
                              className="rounded border border-gray-200 p-1 text-gray-600 disabled:opacity-40"
                            >
                              <ArrowUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => void moveItem(item.id, 'down')}
                              disabled={index === orderedItems.length - 1}
                              className="rounded border border-gray-200 p-1 text-gray-600 disabled:opacity-40"
                            >
                              <ArrowDown className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => openEdit(item)}
                          disabled={busyId === item.id}
                          className="inline-flex items-center gap-1 rounded-md border border-indigo-200 px-2 py-1 text-xs text-indigo-700 hover:bg-indigo-50 disabled:opacity-60"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          تعديل
                        </button>
                        <button
                          onClick={() => void toggleStatus(item)}
                          disabled={busyId === item.id}
                          className="inline-flex items-center rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                        >
                          {item.status === 'AVAILABLE' ? 'إخفاء' : 'إتاحة'}
                        </button>
                        <button
                          onClick={() => void removeItem(item)}
                          disabled={busyId === item.id}
                          className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1 text-xs text-red-700 hover:bg-red-50 disabled:opacity-60"
                        >
                          {busyId === item.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!loading && orderedItems.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-6 text-center text-sm text-gray-500">
                    لا توجد عناصر في المنيو.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-white p-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">توزيع التصنيفات</h3>
        <div className="flex flex-wrap gap-2">
          {(analytics?.byCategory ?? []).map((item, index) => (
            <span
              key={`${item.name}-${index}`}
              className="rounded-md bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700"
            >
              {item.name}: {item.count}
            </span>
          ))}
          {!analytics?.byCategory.length && (
            <span className="text-xs text-gray-500">لا توجد بيانات حالياً.</span>
          )}
        </div>
      </div>
    </div>
  );
}
