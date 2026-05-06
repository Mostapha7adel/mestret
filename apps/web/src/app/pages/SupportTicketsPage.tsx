import { useEffect, useState } from 'react';
import { siteContentApi } from '@/app/lib/api';
import type { SupportTicket } from '@/app/types';

export function SupportTicketsPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadTickets() {
    setLoading(true);
    try {
      const data = await siteContentApi.listSupportTickets();
      setTickets(data);
      setError('');
    } catch {
      setError('تعذر تحميل طلبات الدعم.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTickets();
  }, []);

  async function saveStatus(ticket: SupportTicket, status: SupportTicket['status']) {
    try {
      const updated = await siteContentApi.updateSupportTicket(ticket.id, { status });
      setTickets((prev) => prev.map((item) => (item.id === ticket.id ? updated : item)));
      setError('');
    } catch {
      setError('تعذر تحديث حالة الطلب.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">الدعم الفني</h1>
        <p className="text-sm text-gray-500">متابعة طلبات الدعم القادمة من واجهة المستخدم.</p>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-gray-100 bg-white px-4 py-3">
        <p className="text-sm text-gray-600">
          إجمالي الطلبات: <span className="font-semibold text-gray-900">{tickets.length}</span>
        </p>
        <button
          onClick={() => void loadTickets()}
          className="rounded-md border border-gray-300 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
        >
          تحديث
        </button>
      </div>

      {loading ? <p className="text-sm text-gray-500">جاري التحميل...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <table className="min-w-full text-right">
          <thead className="bg-gray-50 text-sm text-gray-600">
            <tr>
              <th className="px-4 py-3">العميل</th>
              <th className="px-4 py-3">الموضوع</th>
              <th className="px-4 py-3">الرسالة</th>
              <th className="px-4 py-3">الحالة</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-gray-900">{ticket.fullName}</div>
                  <div className="text-gray-500">{ticket.email}</div>
                  <div className="text-xs text-gray-400">
                    {new Date(ticket.createdAt).toLocaleString('ar-EG')}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-700">{ticket.subject}</td>
                <td className="px-4 py-3 text-gray-600">{ticket.message}</td>
                <td className="px-4 py-3">
                  <select
                    className="rounded border border-gray-300 px-2 py-1"
                    value={ticket.status}
                    onChange={(e) =>
                      void saveStatus(ticket, e.target.value as SupportTicket['status'])
                    }
                  >
                    <option value="OPEN">OPEN</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="CLOSED">CLOSED</option>
                  </select>
                </td>
              </tr>
            ))}
            {!loading && tickets.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-sm text-gray-500">
                  لا توجد طلبات دعم حتى الآن.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
