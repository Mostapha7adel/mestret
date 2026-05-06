import { useEffect, useState } from "react";
import { Link } from "react-router";
import { publicApi } from "../lib/public-api";

type PricingContent = Awaited<ReturnType<typeof publicApi.getPricingContent>>;

export function Pricing() {
  const [content, setContent] = useState<PricingContent | null>(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getPricingContent()
      .then((data) => {
        if (active) setContent(data);
      })
      .catch(() => {
        if (active) setContent(null);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pt-24">
      <div className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-gray-900">
            {content?.title ?? "باقات الاشتراك"}
          </h1>
          <p className="mt-3 text-gray-600">
            {content?.subtitle ?? "اختر الباقة المناسبة لمطعمك أو كافيهك."}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {(content?.plans ?? []).map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl border bg-white p-6 shadow-sm ${
                plan.isFeatured ? "border-green-500" : "border-gray-200"
              }`}
            >
              <h2 className="text-xl font-bold text-gray-900">{plan.name}</h2>
              <p className="mt-1 text-sm text-gray-500">{plan.subtitle ?? ""}</p>
              <div className="mt-5 text-3xl font-black text-gray-900">
                {plan.priceSar} SAR
              </div>
              <p className="text-sm text-gray-500">{plan.billingCycle}</p>
              <ul className="mt-5 space-y-2 text-sm text-gray-700">
                {plan.features.map((feature, index) => (
                  <li key={`${plan.id}-${index}`} className="rounded-lg bg-gray-50 px-3 py-2">
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                to={`/join-partner?planId=${plan.id}`}
                className="mt-6 inline-flex w-full justify-center rounded-xl bg-green-500 px-4 py-3 text-sm font-bold text-white hover:bg-green-600"
              >
                {plan.ctaText || "اشترك الآن"}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
