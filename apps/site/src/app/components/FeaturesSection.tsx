import { motion } from "motion/react";
import { Navigation, Search, Tag, Map, ArrowLeft } from "lucide-react";
import { Link } from "react-router";

const ICONS = { Map, Search, Tag } as const;

type FeatureItem = {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  iconKey: keyof typeof ICONS;
  isReverse: boolean;
  sortOrder: number;
};

type FeaturesContent = {
  title: string;
  highlight: string;
  subtitle: string;
  items: FeatureItem[];
};

const fallbackContent: FeaturesContent = {
  title: "كل ما تحتاجه",
  highlight: "في منصة واحدة",
  subtitle:
    "صممنا منصتنا لتكون دليلك الشامل، من اكتشاف المكان وحتى الوصول إليه وتصفح قائمة الطعام.",
  items: [
    {
      id: 1,
      title: "خريطة تفاعلية ومباشرة",
      subtitle: "لا تضيع وقتك في البحث",
      description:
        "اكتشف المطاعم والكافيهات المحيطة بك فوراً عبر خريطة حية واستفد من الاتجاهات الدقيقة.",
      imageUrl:
        "https://images.unsplash.com/photo-1720135885007-454165745e21?crop=entropy&cs=tinysrgb&fit=max&fm=jpg",
      iconKey: "Map",
      isReverse: false,
      sortOrder: 1,
    },
    {
      id: 2,
      title: "بحث ذكي وفلاتر متقدمة",
      subtitle: "ماذا تشتهي اليوم؟",
      description:
        "استخدم البحث الذكي للوصول للمكان المناسب حسب التصنيف أو المسافة أو العرض.",
      imageUrl:
        "https://images.unsplash.com/photo-1557301276-18c1bc4b70be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg",
      iconKey: "Search",
      isReverse: true,
      sortOrder: 2,
    },
    {
      id: 3,
      title: "عروض حصرية وخصومات",
      subtitle: "وفر في كل وجبة",
      description:
        "استمتع بخصومات مستمرة وتابع أفضل العروض المحدثة من المطاعم والكافيهات القريبة.",
      imageUrl:
        "https://images.unsplash.com/photo-1773898203614-e9234f180705?crop=entropy&cs=tinysrgb&fit=max&fm=jpg",
      iconKey: "Tag",
      isReverse: false,
      sortOrder: 3,
    },
  ],
};

export function FeaturesSection({ content }: { content?: FeaturesContent }) {
  const currentContent = content ?? fallbackContent;
  const features = [...currentContent.items].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section className="py-24 bg-white relative overflow-hidden border-t border-gray-100">
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-gray-50 z-0"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-24">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-gray-900"
          >
            {currentContent.title} <br />
            <span className="text-green-500">{currentContent.highlight}</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed"
          >
            {currentContent.subtitle}
          </motion.p>
        </div>

        <div className="space-y-32">
          {features.map((feature, idx) => {
            const Icon = ICONS[feature.iconKey] ?? Map;
            return (
              <div
                key={feature.id}
                className={`flex flex-col lg:flex-row items-center gap-16 ${feature.isReverse ? "lg:flex-row-reverse" : ""}`}
              >
                <motion.div
                  initial={{ opacity: 0, x: feature.isReverse ? -50 : 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.8 }}
                  className="flex-1 text-right w-full"
                >
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-green-50 border border-green-100 mb-6 text-green-500 shadow-sm">
                    <Icon className="w-8 h-8" />
                  </div>
                  <h3 className="text-green-600 text-lg font-bold mb-2">{feature.subtitle}</h3>
                  <h4 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6 leading-tight">
                    {feature.title}
                  </h4>
                  <p className="text-gray-600 text-xl leading-relaxed mb-8">{feature.description}</p>
                  <Link
                    to="/restaurants"
                    className="inline-flex items-center gap-2 px-8 py-3 bg-white border border-gray-200 text-gray-900 rounded-full hover:border-green-500 hover:text-green-600 transition-all font-bold shadow-sm hover:shadow-md"
                  >
                    اكتشف المزيد
                    <ArrowLeft className="w-5 h-5" />
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.8, delay: 0.2 }}
                  className="flex-1 w-full relative perspective-[1000px]"
                >
                  <div className="relative w-full max-w-[500px] h-[350px] mx-auto bg-white rounded-xl border border-gray-200 shadow-2xl shadow-green-500/10 z-10 overflow-hidden transform transition-transform duration-500 hover:scale-[1.02]">
                    <div className="bg-gray-50 border-b border-gray-200 px-4 py-2 flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-400"></div>
                      <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                      <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    </div>

                    <div className="w-full h-full relative bg-gray-50">
                      <img src={feature.imageUrl} alt={feature.title} className="w-full h-full object-cover opacity-90" />

                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-gray-900/10"></div>

                      {idx === 0 && (
                        <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-gray-100">
                          <div className="flex items-center gap-4 text-gray-900">
                            <Navigation className="w-8 h-8 text-green-500" />
                            <div>
                              <div className="font-bold">التوجيه المباشر</div>
                              <div className="text-sm text-gray-500">٢.٤ كم • ٥ دقائق</div>
                            </div>
                          </div>
                        </div>
                      )}

                      {idx === 1 && (
                        <div className="absolute top-6 left-6 right-6 bg-white/95 backdrop-blur-sm p-4 rounded-xl shadow-lg border border-gray-100">
                          <div className="flex gap-2 mb-3">
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">برجر</span>
                            <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm font-medium">أقرب مسافة</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full w-3/4 mb-2"></div>
                          <div className="h-2 bg-gray-200 rounded-full w-1/2"></div>
                        </div>
                      )}

                      {idx === 2 && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white text-gray-900 p-6 rounded-full shadow-2xl border-4 border-green-100 flex flex-col items-center justify-center w-32 h-32 transform -rotate-12">
                          <span className="text-3xl font-black text-green-500">50%</span>
                          <span className="font-bold text-gray-600">خصم</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={`absolute top-1/2 -translate-y-1/2 w-72 h-72 rounded-full blur-[100px] -z-0 ${feature.isReverse ? "-right-10 bg-emerald-500/10" : "-left-10 bg-green-500/10"}`}></div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

