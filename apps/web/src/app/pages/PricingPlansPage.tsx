import { useEffect, useState } from 'react';
import { siteContentApi } from '@/app/lib/api';
import type { SitePricingPlan } from '@/app/types';

const NEW_PLAN: Omit<SitePricingPlan, 'id'> = {
  name: '',
  subtitle: '',
  priceSar: 0,
  billingCycle: 'MONTHLY',
  features: [],
  ctaText: 'اشترك الآن',
  isFeatured: false,
  sortOrder: 0,
  isActive: true,
};

export function PricingPlansPage() {
  const [plans, setPlans] = useState<SitePricingPlan[]>([]);
  const [newPlan, setNewPlan] = useState<Omit<SitePricingPlan, 'id'>>(NEW_PLAN);
  const [featuresInput, setFeaturesInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    siteContentApi
      .listPricingPlans()
      .then(setPlans)
      .catch(() => setError('تعذر تحميل باقات التسعير.'));
  }, []);

  async function createPlan() {
    if (!newPlan.name) return;
    try {
      const created = await siteContentApi.createPricingPlan({
        name: newPlan.name,
        subtitle: newPlan.subtitle ?? undefined,
        priceSar: newPlan.priceSar,
        billingCycle: newPlan.billingCycle,
        ctaText: newPlan.ctaText,
        isFeatured: newPlan.isFeatured,
        sortOrder: newPlan.sortOrder,
        isActive: newPlan.isActive,
        features: featuresInput
          .split('\n')
          .map((item) => item.trim())
          .filter(Boolean),
      });
      setPlans((prev) => [...prev, created]);
      setNewPlan(NEW_PLAN);
      setFeaturesInput('');
    } catch {
      setError('تعذر إنشاء الباقة.');
    }
  }

  async function savePlan(plan: SitePricingPlan) {
    try {
      const updated = await siteContentApi.updatePricingPlan(plan.id, plan);
      setPlans((prev) => prev.map((item) => (item.id === plan.id ? updated : item)));
    } catch {
      setError('تعذر حفظ التعديلات.');
    }
  }

  async function removePlan(id: number) {
    try {
      await siteContentApi.deletePricingPlan(id);
      setPlans((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError('تعذر حذف الباقة.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">إدارة التسعير</h1>
        <p className="text-sm text-gray-500">تحكم في باقات الاشتراك الظاهرة على الموقع.</p>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm space-y-3">
        <h2 className="font-semibold text-gray-900">إضافة باقة جديدة</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <input
            className="rounded border border-gray-300 px-3 py-2"
            placeholder="اسم الباقة"
            value={newPlan.name}
            onChange={(e) => setNewPlan((prev) => ({ ...prev, name: e.target.value }))}
          />
          <input
            className="rounded border border-gray-300 px-3 py-2"
            placeholder="عنوان فرعي"
            value={newPlan.subtitle ?? ''}
            onChange={(e) => setNewPlan((prev) => ({ ...prev, subtitle: e.target.value }))}
          />
          <input
            className="rounded border border-gray-300 px-3 py-2"
            placeholder="السعر"
            type="number"
            value={newPlan.priceSar}
            onChange={(e) =>
              setNewPlan((prev) => ({ ...prev, priceSar: Number(e.target.value || 0) }))
            }
          />
          <input
            className="rounded border border-gray-300 px-3 py-2"
            placeholder="دورة الفوترة"
            value={newPlan.billingCycle}
            onChange={(e) =>
              setNewPlan((prev) => ({ ...prev, billingCycle: e.target.value }))
            }
          />
          <textarea
            className="rounded border border-gray-300 px-3 py-2 md:col-span-2"
            placeholder="المزايا (كل ميزة في سطر)"
            rows={4}
            value={featuresInput}
            onChange={(e) => setFeaturesInput(e.target.value)}
          />
        </div>
        <button
          onClick={() => void createPlan()}
          className="rounded bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
        >
          إضافة الباقة
        </button>
      </div>

      <div className="space-y-4">
        {plans.map((plan) => (
          <div key={plan.id} className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <input
                className="rounded border border-gray-300 px-3 py-2"
                value={plan.name}
                onChange={(e) =>
                  setPlans((prev) =>
                    prev.map((item) =>
                      item.id === plan.id ? { ...item, name: e.target.value } : item,
                    ),
                  )
                }
              />
              <input
                className="rounded border border-gray-300 px-3 py-2"
                type="number"
                value={plan.priceSar}
                onChange={(e) =>
                  setPlans((prev) =>
                    prev.map((item) =>
                      item.id === plan.id
                        ? { ...item, priceSar: Number(e.target.value || 0) }
                        : item,
                    ),
                  )
                }
              />
              <input
                className="rounded border border-gray-300 px-3 py-2"
                value={plan.billingCycle}
                onChange={(e) =>
                  setPlans((prev) =>
                    prev.map((item) =>
                      item.id === plan.id
                        ? { ...item, billingCycle: e.target.value }
                        : item,
                    ),
                  )
                }
              />
            </div>
            <textarea
              className="mt-3 w-full rounded border border-gray-300 px-3 py-2"
              rows={4}
              value={plan.features.join('\n')}
              onChange={(e) =>
                setPlans((prev) =>
                  prev.map((item) =>
                    item.id === plan.id
                      ? {
                          ...item,
                          features: e.target.value
                            .split('\n')
                            .map((line) => line.trim())
                            .filter(Boolean),
                        }
                      : item,
                  ),
                )
              }
            />
            <div className="mt-3 flex gap-2">
              <button
                onClick={() => void savePlan(plan)}
                className="rounded bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                حفظ
              </button>
              <button
                onClick={() => void removePlan(plan.id)}
                className="rounded bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
              >
                حذف
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
