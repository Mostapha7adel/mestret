import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Link } from "react-router";

const partners = [
  {
    id: 1,
    name: "مطعم الأصالة",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600",
    offer: "خصم 30%",
  },
  {
    id: 2,
    name: "كافيه الحديقة",
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600",
    offer: "2+1 مجاناً",
  },
  {
    id: 3,
    name: "مطعم البحر",
    image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=600",
    offer: "وجبة عائلية",
  },
  {
    id: 4,
    name: "حلويات السعادة",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=600",
    offer: "خصم 25%",
  },
  {
    id: 5,
    name: "برجر هاوس",
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600",
    offer: "وجبة كاملة",
  },
  {
    id: 6,
    name: "بيتزا إكسبريس",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600",
    offer: "عرض خاص",
  },
];

export function PartnersSection() {
  const ref = useRef<HTMLDivElement>(null);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const x = useTransform(scrollYProgress, [0, 1], [-100, 100]);

  return (
    <section ref={ref} className="py-24 bg-gray-50 overflow-hidden relative">
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl mb-4 font-bold bg-gradient-to-r from-green-500 via-emerald-600 to-teal-500 bg-clip-text text-transparent">
            شركاؤنا المميزون
          </h2>
          <p className="text-xl text-gray-600">
            أفضل المطاعم والكافيهات في خدمتك
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {partners.map((partner, index) => (
            (() => {
              const partnerHref = isMobile ? `/map?restaurant=${partner.id}` : `/restaurant/${partner.id}`;

              return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ y: -10 }}
              className="group relative"
            >
              <div className="absolute inset-0 bg-green-500/10 rounded-2xl blur-xl group-hover:blur-2xl transition-all"></div>
              <Link
                to={partnerHref}
                className="relative block overflow-hidden rounded-2xl bg-white border border-gray-200 hover:border-green-300 shadow-sm hover:shadow-xl transition-all"
              >
                <div className="aspect-video overflow-hidden">
                  <motion.img
                    src={partner.image}
                    alt={partner.name}
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.6 }}
                  />
                </div>
                <div className="p-6 border-t border-gray-100 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-gray-900">{partner.name}</h3>
                  <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium shadow-sm">
                    <span>{partner.offer}</span>
                  </div>
                </div>
              </Link>
            </motion.div>
              );
            })()
          ))}
        </div>
      </div>

      <motion.div
        style={{ x }}
        className="absolute bottom-0 right-0 w-96 h-96 bg-green-200/40 rounded-full blur-3xl pointer-events-none z-0"
      />
    </section>
  );
}
