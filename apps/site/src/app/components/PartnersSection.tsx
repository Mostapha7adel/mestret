import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Link } from "react-router";

type PartnerItem = {
  id: number;
  name: string;
  imageUrl: string;
  offerText: string;
  restaurantId: number | null;
};

type PartnersContent = {
  title: string;
  subtitle: string;
  items: PartnerItem[];
};

const fallbackPartners: PartnersContent = {
  title: "شركاؤنا المميزون",
  subtitle: "أفضل المطاعم والكافيهات في خدمتك",
  items: [
    {
      id: 1,
      name: "مطعم الأصالة",
      imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600",
      offerText: "خصم 30%",
      restaurantId: 1,
    },
    {
      id: 2,
      name: "كافيه الحديقة",
      imageUrl: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600",
      offerText: "2+1 مجاناً",
      restaurantId: 2,
    },
  ],
};

export function PartnersSection({ content }: { content?: PartnersContent }) {
  const ref = useRef<HTMLDivElement>(null);
  const currentContent = content ?? fallbackPartners;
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
            {currentContent.title}
          </h2>
          <p className="text-xl text-gray-600">{currentContent.subtitle}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {currentContent.items.map((partner, index) => {
            const href = partner.restaurantId
              ? isMobile
                ? `/map?restaurant=${partner.restaurantId}`
                : `/restaurant/${partner.restaurantId}`
              : "/restaurants";

            return (
              <motion.div
                key={partner.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ y: -10 }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-green-500/10 rounded-2xl blur-xl group-hover:blur-2xl transition-all"></div>
                <Link
                  to={href}
                  className="relative block overflow-hidden rounded-2xl bg-white border border-gray-200 hover:border-green-300 shadow-sm hover:shadow-xl transition-all"
                >
                  <div className="aspect-video overflow-hidden">
                    <motion.img
                      src={partner.imageUrl}
                      alt={partner.name}
                      className="w-full h-full object-cover"
                      whileHover={{ scale: 1.1 }}
                      transition={{ duration: 0.6 }}
                    />
                  </div>
                  <div className="p-6 border-t border-gray-100 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-900">{partner.name}</h3>
                    <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium shadow-sm">
                      <span>{partner.offerText}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>

      <motion.div
        style={{ x }}
        className="absolute bottom-0 right-0 w-96 h-96 bg-green-200/40 rounded-full blur-3xl pointer-events-none z-0"
      />
    </section>
  );
}

