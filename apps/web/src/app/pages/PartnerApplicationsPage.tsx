import { useEffect, useState } from 'react';
import { siteContentApi } from '@/app/lib/api';
import type { PartnerApplication } from '@/app/types';

export function PartnerApplicationsPage() {
  const [applications, setApplications] = useState<PartnerApplication[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadApplications() {
    setLoading(true);
    try {
      const data = await siteContentApi.listPartnerApplications();
      setApplications(data);
      setError('');
    } catch {
      setError('تعذر تحميل طلبات الشركاء.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadApplications();
  }, []);

  async function updateStatus(
    application: PartnerApplication,
    status: PartnerApplication['status'],
  ) {
    try {
      const updated = await siteContentApi.updatePartnerApplication(application.id, {
        status,
      });
      setApplications((prev) =>
        prev.map((item) => (item.id === application.id ? updated : item)),
      );
      setError('');
    } catch {
      setError('تعذر تحديث حالة الطلب.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">طلبات الانضمام والاشتراكات</h1>
        <p className="text-sm text-gray-500">
          مراجعة طلبات المطاعم والكافيهات القادمة من صفحة انضم كشريك.
        </p>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-3">
        <p className="text-sm text-gray-600">
          إجمالي الطلبات: <span className="font-semibold text-gray-900">{applications.length}</span>
        </p>
        <button
          onClick={() => void loadApplications()}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
        >
          تحديث
        </button>
      </div>

      {loading ? <p className="text-sm text-gray-500">جاري التحميل...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      {applications.length === 0 && !loading ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
          لا توجد طلبات انضمام حتى الآن.
        </div>
      ) : null}

      <div className="space-y-4">
        {applications.map((application) => (
          <div key={application.id} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-900">{application.businessName}</h3>
                <p className="text-sm text-gray-500">
                  {application.fullName} - {application.email}
                </p>
                <p className="text-xs text-gray-500">
                  الباقة: {application.plan?.name ?? 'بدون باقة محددة'} | النوع: {application.businessType}
                </p>
                <p className="text-xs text-gray-400">
                  {new Date(application.createdAt).toLocaleString('ar-EG')}
                </p>
              </div>
              <select
                className="rounded border border-gray-300 px-3 py-1.5 text-sm"
                value={application.status}
                onChange={(e) =>
                  void updateStatus(
                    application,
                    e.target.value as PartnerApplication['status'],
                  )
                }
              >
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="REJECTED">REJECTED</option>
              </select>
            </div>
            {application.notes ? (
              <p className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
                {application.notes}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
