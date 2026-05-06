import { useEffect, useState } from "react";
import { Link } from "react-router";
import { publicApi } from "../lib/public-api";

type AboutContent = Awaited<ReturnType<typeof publicApi.getAboutContent>>;

export function About() {
  const [content, setContent] = useState<AboutContent | null>(null);

  useEffect(() => {
    let active = true;
    publicApi
      .getAboutContent()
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
    <div className="min-h-screen bg-gray-50 pt-20">
      <section className="border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div className="text-right">
              <h1 className="text-4xl font-bold text-gray-900 md:text-5xl">
                {content?.title ?? "من نحن؟"}
              </h1>
              <p className="mt-5 text-lg leading-8 text-gray-600">
                {content?.subtitle ?? "نحن منصة تربط العملاء بأفضل المطاعم والكافيهات."}
              </p>
              <Link
                to="/restaurants"
                className="mt-8 inline-flex rounded-xl bg-green-500 px-6 py-3 text-sm font-bold text-white hover:bg-green-600"
              >
                {content?.ctaText ?? "ابدأ الاستكشاف الآن"}
              </Link>
            </div>
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
              <img
                src={content?.heroImageUrl || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200"}
                alt="about"
                className="h-80 w-full object-cover md:h-[420px]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-16">
        <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
          <h2 className="text-3xl font-bold text-gray-900">
            {content?.storyTitle ?? "قصتنا"}
          </h2>
          <p className="mt-4 whitespace-pre-line text-lg leading-8 text-gray-600">
            {content?.storyBody ??
              "نطور المنصة بشكل مستمر لتقديم تجربة اكتشاف مريحة وسريعة للعملاء والشركاء."}
          </p>
        </div>
      </section>
    </div>
  );
}
