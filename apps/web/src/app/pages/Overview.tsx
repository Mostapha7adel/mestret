import { useEffect, useState } from 'react';
import { Star, TrendingUp, Users, Utensils } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardApi } from '@/app/lib/api';
import { getAccessToken } from '@/app/lib/token';
import type { DashboardOverview } from '@/app/types';

const fallbackWeekly = [
  { name: 'السبت', visits: 0, users: 0 },
  { name: 'الأحد', visits: 0, users: 0 },
  { name: 'الإثنين', visits: 0, users: 0 },
  { name: 'الثلاثاء', visits: 0, users: 0 },
  { name: 'الأربعاء', visits: 0, users: 0 },
  { name: 'الخميس', visits: 0, users: 0 },
  { name: 'الجمعة', visits: 0, users: 0 },
];

export function Overview() {
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!getAccessToken()) {
        setLoading(false);
        return;
      }
      try {
        const data = await dashboardApi.overview();
        setOverview(data);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  const totals = overview?.totals;
  const weekly = overview?.weekly.length ? overview.weekly : fallbackWeekly;
  const topRestaurants = overview?.topRestaurants ?? [];
  const operations = overview?.operations;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">نظرة عامة</h1>
        <p className="mt-1 text-sm text-gray-500">
          إحصائيات وأداء منصة استكشاف المطاعم الخاصة بك.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: 'إجمالي المطاعم',
            value: totals?.restaurants ?? 0,
            icon: Utensils,
            color: 'text-blue-600',
            bg: 'bg-blue-100',
          },
          {
            title: 'المستخدمين النشطين',
            value: totals?.activeUsers ?? 0,
            icon: Users,
            color: 'text-green-600',
            bg: 'bg-green-100',
          },
          {
            title: 'متوسط التقييمات',
            value: totals?.avgRating?.toFixed(1) ?? '0.0',
            icon: Star,
            color: 'text-yellow-600',
            bg: 'bg-yellow-100',
          },
          {
            title: 'معدل التفاعل',
            value: `${(totals?.interactionRate ?? 0).toFixed(1)}%`,
            icon: TrendingUp,
            color: 'text-indigo-600',
            bg: 'bg-indigo-100',
          },
        ].map((stat) => (
          <div
            key={stat.title}
            className="bg-white overflow-hidden rounded-xl border border-gray-100 shadow-sm"
          >
            <div className="p-5">
              <div className="flex items-center">
                <div className={`flex-shrink-0 rounded-md p-3 ${stat.bg}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div className="mr-5 w-0 flex-1">
                  <dl>
                    <dt className="truncate text-sm font-medium text-gray-500">{stat.title}</dt>
                    <dd className="mt-1 text-2xl font-semibold text-gray-900">
                      {loading ? '...' : stat.value}
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">متابعة تشغيل المنصة</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {[
            { label: 'مطاعم غير مفعلة', value: operations?.inactiveRestaurants ?? 0 },
            { label: 'مطاعم بدون موقع', value: operations?.restaurantsWithoutLocation ?? 0 },
            { label: 'مطاعم بدون صورة', value: operations?.restaurantsWithoutCover ?? 0 },
            { label: 'اعتمادات معلقة', value: operations?.pendingApprovals ?? 0 },
            { label: 'أصناف مخزونها منخفض', value: operations?.lowStockItems ?? 0 },
            { label: 'حملات نشطة', value: operations?.activeCampaigns ?? 0 },
          ].map((item) => (
            <div key={item.label} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
              <p className="text-xs text-gray-500">{item.label}</p>
              <p className="mt-1 text-2xl font-semibold text-gray-900">{loading ? '...' : item.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            الزيارات والتفاعل (أسبوعياً)
          </h2>
          <div className="h-72" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weekly} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="visits"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorVisits)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">أفضل المطاعم تقييماً</h2>
          <div className="space-y-4">
            {topRestaurants.length === 0 && (
              <p className="text-sm text-gray-500">لا توجد بيانات حالياً.</p>
            )}
            {topRestaurants.map((restaurant, i) => (
              <div key={`${restaurant.name}-${i}`} className="flex items-center justify-between">
                <div className="flex items-center space-x-reverse space-x-3">
                  <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-gray-600 font-medium text-sm">{i + 1}</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{restaurant.name}</p>
                    <p className="text-xs text-gray-500">{restaurant.reviews} تقييم</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="mr-1 text-sm font-medium text-gray-900">
                    {restaurant.rating.toFixed(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
