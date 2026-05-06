import { motion, useScroll, useTransform } from "motion/react";
import { Search, MapPin, Gift, Smile } from "lucide-react";
import { useRef } from "react";
import { Link } from "react-router";

const ICONS = {
  Search,
  MapPin,
  Gift,
  Smile,
} as const;

type HowItWorksStep = {
  id: number;
  iconKey: keyof typeof ICONS;
  title: string;
  description: string;
};

type HowItWorksContent = {
  title: string;
  subtitle: string;
  ctaText: string;
  steps: HowItWorksStep[];
};

const fallbackContent: HowItWorksContent = {
  title: "كيف تعمل المنصة؟",
  subtitle: "أربع خطوات بسيطة للحصول على أفضل العروض",
  ctaText: "ابدأ الآن",
  steps: [
    {
      id: 1,
      iconKey: "Search",
      title: "ابحث",
      description: "ابحث عن المطاعم والكافيهات القريبة منك",
    },
    {
      id: 2,
      iconKey: "MapPin",
      title: "اختر",
      description: "اختر المكان المناسب من الخريطة التفاعلية",
    },
    {
      id: 3,
      iconKey: "Gift",
      title: "احصل على العرض",
      description: "استفد من العروض والخصومات الحصرية",
    },
    {
      id: 4,
      iconKey: "Smile",
      title: "استمتع",
      description: "استمتع بتجربة طعام رائعة بأسعار مميزة",
    },
  ],
};

const COLORS = [
  "from-green-400 to-emerald-500",
  "from-emerald-400 to-teal-500",
  "from-teal-400 to-cyan-500",
  "from-green-500 to-lime-500",
];

export function HowItWorks({ content }: { content?: HowItWorksContent }) {
  const ref = useRef<HTMLDivElement>(null);
  const currentContent = content ?? fallbackContent;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.9, 1, 0.9]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0.5, 1, 1, 0.5]);

  return (
    <section ref={ref} className="py-24 bg-white relative overflow-hidden border-t border-gray-100">
      <motion.div style={{ scale, opacity }} className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl mb-4 font-bold bg-gradient-to-r from-green-500 via-emerald-600 to-teal-500 bg-clip-text text-transparent">
            {currentContent.title}
          </h2>
          <p className="text-xl text-gray-600">{currentContent.subtitle}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
          {currentContent.steps.map((step, index) => {
            const Icon = ICONS[step.iconKey] ?? Search;
            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-green-100 rounded-2xl blur-xl group-hover:bg-green-200 transition-all opacity-50"></div>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="relative bg-white rounded-2xl p-8 border border-gray-200 shadow-sm hover:shadow-xl hover:border-green-300 transition-all z-10 h-full flex flex-col items-center text-center"
                >
                  <div className="absolute -top-4 -right-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-bold shadow-md">
                      {index + 1}
                    </div>
                  </div>

                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${COLORS[index % COLORS.length]} flex items-center justify-center mb-6 mt-2 shadow-md`}
                  >
                    <Icon className="w-10 h-10 text-white" />
                  </motion.div>

                  <h3 className="text-xl font-bold mb-3 text-gray-900">{step.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
                </motion.div>

                {index < currentContent.steps.length - 1 && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: index * 0.2 + 0.4 }}
                    className="hidden lg:block absolute top-1/2 left-full w-full h-0.5 bg-gradient-to-r from-green-300 to-emerald-300 origin-left z-0"
                    style={{ transform: "translateX(-50%)" }}
                  />
                )}
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="text-center mt-16"
        >
          <Link to="/map">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="relative group">
              <div className="absolute inset-0 bg-green-500 rounded-full blur-md opacity-30 group-hover:opacity-60 transition-opacity"></div>
              <div className="relative bg-green-500 text-white font-bold px-10 py-4 rounded-full shadow-lg hover:bg-green-600 transition-all text-lg">
                {currentContent.ctaText}
              </div>
            </motion.button>
          </Link>
        </motion.div>
      </motion.div>

      <div className="absolute top-20 right-10 w-32 h-32 bg-green-200 rounded-full blur-3xl animate-pulse opacity-50 z-0"></div>
      <div className="absolute bottom-20 left-10 w-40 h-40 bg-emerald-200 rounded-full blur-3xl animate-pulse opacity-50 z-0"></div>
    </section>
  );
}

