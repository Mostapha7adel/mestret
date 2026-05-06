import { useEffect, useState } from 'react';
import { Ban, CheckCircle, Plus, Search, Shield, UserPlus } from 'lucide-react';
import { useAuth } from '@/app/auth/AuthContext';
import { usersApi } from '@/app/lib/api';
import type { CreateManagedUserInput, ManagedUser, RoleName } from '@/app/types';

const DEFAULT_CREATE_FORM: CreateManagedUserInput = {
  fullName: '',
  email: '',
  password: '',
  phone: '',
  role: 'RESTAURANT_MANAGER',
  status: 'ACTIVE',
};

function roleLabel(role: RoleName) {
  if (role === 'SUPER_ADMIN') return 'سوبر أدمن';
  if (role === 'ADMIN') return 'أدمن';
  return 'مدير مطعم/كافيه';
}

function statusLabel(status: ManagedUser['status']) {
  return status === 'ACTIVE' ? 'نشط' : 'محظور';
}

export function UsersList() {
  const { user: currentUser } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] =
    useState<CreateManagedUserInput>(DEFAULT_CREATE_FORM);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadUsers(searchTerm);
    }, 300);
    return () => clearTimeout(id);
  }, [searchTerm]);

  useEffect(() => {
    void loadUsers('');
  }, []);

  async function loadUsers(q: string) {
    setLoading(true);
    setError('');
    try {
      const data = await usersApi.list({ page: 1, limit: 50, q });
      setUsers(data.data);
    } catch {
      setError('تعذر تحميل المستخدمين حالياً.');
    } finally {
      setLoading(false);
    }
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      await usersApi.create({
        fullName: createForm.fullName.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        phone: createForm.phone?.trim() || undefined,
        role: createForm.role,
        status: createForm.status ?? 'ACTIVE',
      });
      setCreateForm(DEFAULT_CREATE_FORM);
      setShowCreate(false);
      await loadUsers(searchTerm);
    } catch {
      setError('تعذر إنشاء المستخدم. تأكد من البريد والبيانات.');
    } finally {
      setCreating(false);
    }
  }

  async function toggleUserStatus(target: ManagedUser) {
    if (currentUser?.id === target.id) {
      setError('لا يمكن حظر حسابك الحالي.');
      return;
    }

    setBusyId(target.id);
    setError('');
    const nextStatus = target.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    try {
      const updated = await usersApi.updateStatus(target.id, nextStatus);
      setUsers((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch {
      setError('تعذر تحديث حالة المستخدم.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">إدارة المستخدمين</h1>
          <p className="mt-1 text-sm text-gray-500">
            هذه الصفحة متاحة للسوبر أدمن فقط لإدارة الحسابات والأدوار.
          </p>
        </div>
        <button
          onClick={() => setShowCreate((prev) => !prev)}
          className="mt-4 sm:mt-0 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="-mr-1 ml-2 h-5 w-5" />
          {showCreate ? 'إغلاق النموذج' : 'إنشاء مستخدم'}
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={createUser}
          className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 grid grid-cols-1 sm:grid-cols-6 gap-3"
        >
          <input
            value={createForm.fullName}
            onChange={(e) =>
              setCreateForm((prev) => ({ ...prev, fullName: e.target.value }))
            }
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="الاسم الكامل"
            required
          />
          <input
            type="email"
            value={createForm.email}
            onChange={(e) =>
              setCreateForm((prev) => ({ ...prev, email: e.target.value }))
            }
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="البريد الإلكتروني"
            dir="ltr"
            required
          />
          <input
            type="password"
            value={createForm.password}
            onChange={(e) =>
              setCreateForm((prev) => ({ ...prev, password: e.target.value }))
            }
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="كلمة المرور"
            dir="ltr"
            minLength={8}
            required
          />
          <input
            value={createForm.phone ?? ''}
            onChange={(e) =>
              setCreateForm((prev) => ({ ...prev, phone: e.target.value }))
            }
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            placeholder="رقم الهاتف (اختياري)"
            dir="ltr"
          />
          <select
            value={createForm.role}
            onChange={(e) =>
              setCreateForm((prev) => ({
                ...prev,
                role: e.target.value as RoleName,
              }))
            }
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          >
            <option value="SUPER_ADMIN">سوبر أدمن</option>
            <option value="ADMIN">أدمن</option>
            <option value="RESTAURANT_MANAGER">مدير مطعم/كافيه</option>
          </select>
          <div className="flex items-center gap-2">
            <select
              value={createForm.status ?? 'ACTIVE'}
              onChange={(e) =>
                setCreateForm((prev) => ({
                  ...prev,
                  status: e.target.value as 'ACTIVE' | 'BLOCKED',
                }))
              }
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
            >
              <option value="ACTIVE">نشط</option>
              <option value="BLOCKED">محظور</option>
            </select>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {creating ? (
                '...'
              ) : (
                <>
                  <UserPlus className="h-4 w-4 ml-1" />
                  إنشاء
                </>
              )}
            </button>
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
            className="block w-full rounded-md border-0 py-2 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
            placeholder="ابحث بالاسم، البريد، أو رقم الهاتف..."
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
                <th className="py-3.5 pr-4 pl-3 text-sm font-semibold text-gray-900 sm:pr-6">
                  المستخدم
                </th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">
                  معلومات التواصل
                </th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">
                  الدور
                </th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">
                  الحالة
                </th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">
                  إجراء
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {loading && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-gray-500">
                    جارٍ تحميل المستخدمين...
                  </td>
                </tr>
              )}
              {!loading && users.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-gray-500">
                    لا توجد نتائج.
                  </td>
                </tr>
              )}
              {users.map((user) => {
                const isCurrentUser = currentUser?.id === user.id;
                return (
                  <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                    <td className="whitespace-nowrap py-4 pr-4 pl-3 sm:pr-6">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                          {user.fullName.charAt(0)}
                        </div>
                        <div className="mr-4">
                          <div className="font-medium text-gray-900">{user.fullName}</div>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <div className="text-gray-900">{user.email}</div>
                      <div className="text-gray-500 text-xs" dir="ltr">
                        {user.phone ?? '-'}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <Shield className="h-3 w-3 text-indigo-500" />
                        {roleLabel(user.role)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                          user.status === 'ACTIVE'
                            ? 'bg-green-50 text-green-700 ring-green-600/20'
                            : 'bg-red-50 text-red-700 ring-red-600/20'
                        }`}
                      >
                        {statusLabel(user.status)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                      <button
                        onClick={() => void toggleUserStatus(user)}
                        disabled={busyId === user.id || isCurrentUser}
                        title={isCurrentUser ? 'لا يمكن حظر حسابك الحالي' : undefined}
                        className={`p-1.5 rounded-md flex items-center gap-1 text-xs ${
                          user.status === 'ACTIVE'
                            ? 'text-red-600 hover:text-red-900 bg-red-50'
                            : 'text-green-600 hover:text-green-900 bg-green-50'
                        } disabled:opacity-60 disabled:cursor-not-allowed`}
                      >
                        {user.status === 'ACTIVE' ? (
                          <>
                            <Ban className="h-4 w-4" />
                            {isCurrentUser ? 'حسابك' : 'حظر'}
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4" />
                            تفعيل
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
