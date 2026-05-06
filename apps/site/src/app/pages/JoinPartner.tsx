import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { publicApi } from '../lib/public-api';

type PricingContent = Awaited<ReturnType<typeof publicApi.getPricingContent>>;

export function JoinPartner() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const selectedPlanFromUrl = Number(params.get('planId') || 0);
  const [pricing, setPricing] = useState<PricingContent | null>(null);
  const [joinTitle, setJoinTitle] = useState('انضم كشريك');
  const [joinSubtitle, setJoinSubtitle] = useState(
    'أنشئ حساب المطعم/الكافيه بعد اختيار الباقة المناسبة.',
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState<
    'RESTAURANT' | 'CAFE' | 'DESSERT' | 'FASTFOOD'
  >('RESTAURANT');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [planId, setPlanId] = useState<number | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedPlanFromUrl <= 0) {
      navigate('/pricing', { replace: true });
      return;
    }
    setPlanId(selectedPlanFromUrl);
  }, [navigate, selectedPlanFromUrl]);

  useEffect(() => {
    let active = true;
    publicApi
      .getPricingContent()
      .then((data) => {
        if (!active) return;
        setPricing(data);
      })
      .catch(() => {
        if (!active) return;
        setPricing(null);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    publicApi
      .getHomeContent()
      .then((data) => {
        if (!active) return;
        setJoinTitle(data.partnerJoin.title);
        setJoinSubtitle(data.partnerJoin.subtitle);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const planOptions = useMemo(() => pricing?.plans ?? [], [pricing]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setDone('');
    try {
      const response = await publicApi.createPartnerApplication({
        fullName,
        email,
        phone,
        password,
        businessName,
        businessType,
        city,
        address,
        planId,
        notes,
      });
      setDone(response.message);
      setPassword('');
    } catch {
      setError('تعذر إرسال الطلب، تأكد من صحة البيانات.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="mx-auto max-w-4xl px-4 pb-16">
        <h1 className="text-4xl font-bold text-gray-900">{joinTitle}</h1>
        <p className="mt-2 text-gray-600">{joinSubtitle}</p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:grid-cols-2"
        >
          <input
            className="rounded-xl border border-gray-300 px-4 py-3"
            placeholder="الاسم الكامل"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <input
            className="rounded-xl border border-gray-300 px-4 py-3"
            placeholder="البريد الإلكتروني"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="rounded-xl border border-gray-300 px-4 py-3"
            placeholder="رقم الهاتف"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
          <input
            className="rounded-xl border border-gray-300 px-4 py-3"
            placeholder="كلمة المرور"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            className="rounded-xl border border-gray-300 px-4 py-3"
            placeholder="اسم النشاط"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
          />
          <select
            className="rounded-xl border border-gray-300 px-4 py-3"
            value={businessType}
            onChange={(e) =>
              setBusinessType(
                e.target.value as 'RESTAURANT' | 'CAFE' | 'DESSERT' | 'FASTFOOD',
              )
            }
          >
            <option value="RESTAURANT">مطعم</option>
            <option value="CAFE">كافيه</option>
            <option value="DESSERT">حلويات</option>
            <option value="FASTFOOD">وجبات سريعة</option>
          </select>
          <input
            className="rounded-xl border border-gray-300 px-4 py-3"
            placeholder="المدينة"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <input
            className="rounded-xl border border-gray-300 px-4 py-3"
            placeholder="العنوان"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <select
            className="rounded-xl border border-gray-300 px-4 py-3 md:col-span-2"
            value={planId ?? ''}
            onChange={(e) =>
              setPlanId(e.target.value ? Number(e.target.value) : undefined)
            }
            required
          >
            <option value="">اختر باقة الاشتراك</option>
            {planOptions.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name} - {plan.priceSar} SAR ({plan.billingCycle})
              </option>
            ))}
          </select>
          <textarea
            className="min-h-28 rounded-xl border border-gray-300 px-4 py-3 md:col-span-2"
            placeholder="ملاحظات إضافية"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          {done ? <p className="text-sm text-green-700 md:col-span-2">{done}</p> : null}
          {error ? <p className="text-sm text-red-700 md:col-span-2">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-green-500 px-4 py-3 font-bold text-white hover:bg-green-600 disabled:opacity-60 md:col-span-2"
          >
            {loading ? 'جاري الإرسال...' : 'إنشاء حساب الشريك'}
          </button>
        </form>
      </div>
    </div>
  );
}
