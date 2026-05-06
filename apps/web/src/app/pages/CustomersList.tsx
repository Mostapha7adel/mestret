import { useEffect, useState } from 'react';
import { Ban, CheckCircle, Search, Users } from 'lucide-react';
import { customersApi } from '@/app/lib/api';
import type { CustomerUser } from '@/app/types';

function statusLabel(status: CustomerUser['status']) {
  return status === 'ACTIVE' ? 'نشط' : 'محظور';
}

export function CustomersList() {
  const [searchTerm, setSearchTerm] = useState('');
  const [customers, setCustomers] = useState<CustomerUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const id = setTimeout(() => {
      void loadCustomers(searchTerm);
    }, 300);
    return () => clearTimeout(id);
  }, [searchTerm]);

  useEffect(() => {
    void loadCustomers('');
  }, []);

  async function loadCustomers(q: string) {
    setLoading(true);
    setError('');
    try {
      const data = await customersApi.list({ page: 1, limit: 50, q });
      setCustomers(data.data);
    } catch {
      setError('تعذر تحميل العملاء حالياً.');
    } finally {
      setLoading(false);
    }
  }

  async function toggleStatus(target: CustomerUser) {
    setBusyId(target.id);
    setError('');
    const nextStatus = target.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    try {
      const updated = await customersApi.updateStatus(target.id, nextStatus);
      setCustomers((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch {
      setError('تعذر تحديث حالة العميل.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">إدارة العملاء</h1>
        <p className="mt-1 text-sm text-gray-500">
          كل عميل يسجل حساب جديد في الموقع يظهر هنا تلقائياً.
        </p>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex gap-4 items-center">
        <div className="relative w-full sm:w-96">
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full rounded-md border-0 py-2 pr-10 pl-3 text-gray-900 ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-indigo-600 sm:text-sm"
            placeholder="ابحث بالاسم أو البريد أو رقم الهاتف..."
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
                <th className="py-3.5 pr-4 pl-3 text-sm font-semibold text-gray-900 sm:pr-6">العميل</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">معلومات التواصل</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">تاريخ التسجيل</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">الحالة</th>
                <th className="px-3 py-3.5 text-sm font-semibold text-gray-900">إجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {loading && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-gray-500">
                    جارٍ تحميل العملاء...
                  </td>
                </tr>
              )}
              {!loading && customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-sm text-gray-500">
                    لا يوجد عملاء مسجلون بعد.
                  </td>
                </tr>
              )}
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                  <td className="whitespace-nowrap py-4 pr-4 pl-3 sm:pr-6">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
                        {customer.fullName.charAt(0)}
                      </div>
                      <div className="mr-4">
                        <div className="font-medium text-gray-900">{customer.fullName}</div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    <div className="text-gray-900">{customer.email}</div>
                    <div className="text-gray-500 text-xs" dir="ltr">
                      {customer.phone ?? '-'}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    {new Date(customer.createdAt).toLocaleDateString('ar-SA')}
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                        customer.status === 'ACTIVE'
                          ? 'bg-green-50 text-green-700 ring-green-600/20'
                          : 'bg-red-50 text-red-700 ring-red-600/20'
                      }`}
                    >
                      {statusLabel(customer.status)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                    <button
                      onClick={() => void toggleStatus(customer)}
                      disabled={busyId === customer.id}
                      className={`p-1.5 rounded-md flex items-center gap-1 text-xs ${
                        customer.status === 'ACTIVE'
                          ? 'text-red-600 hover:text-red-900 bg-red-50'
                          : 'text-green-600 hover:text-green-900 bg-green-50'
                      } disabled:opacity-60`}
                    >
                      {customer.status === 'ACTIVE' ? (
                        <>
                          <Ban className="h-4 w-4" />
                          حظر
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
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-lg border border-indigo-100 bg-indigo-50 px-4 py-3 text-sm text-indigo-700 flex items-center gap-2">
        <Users className="h-4 w-4" />
        إنشاء حساب جديد في الواجهة العامة يضيف العميل هنا تلقائياً.
      </div>
    </div>
  );
}

