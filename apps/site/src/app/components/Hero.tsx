import { motion } from "motion/react";
import { Search, MapPin, ArrowLeft } from "lucide-react";
import { Link } from "react-router";

type HeroContent = {
  title: string;
  highlight: string;
  description: string;
  imageUrl: string;
  cardImageUrl: string;
  primaryCtaText: string;
  secondaryCtaText: string;
};

const defaultHeroContent: HeroContent = {
  title: "دليلك الأمثل لـ",
  highlight: "المطاعم والكافيهات",
  description:
    "اكتشف أفضل الأماكن حولك، احصل على اتجاهات دقيقة وتصفح قوائم الطعام عبر منصتنا المباشرة، واستمتع بعروض حصرية لا تفوت.",
  imageUrl:
    "https://images.unsplash.com/photo-1524661135-423995f22d0b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwzfHx3ZWIlMjBtYXB8ZW58MXx8fHwxNzc3MjE4NzgzfDA&ixlib=rb-4.1.0&q=80&w=1080",
  cardImageUrl:
    "https://images.unsplash.com/photo-1557301276-18c1bc4b70be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg",
  primaryCtaText: "تصفح المطاعم",
  secondaryCtaText: "عرض الخريطة",
};

export function Hero({ content }: { content?: HeroContent }) {
  const heroContent = content ?? defaultHeroContent;

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-gray-50 pt-20 pb-10">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#10b98120_1px,transparent_1px),linear-gradient(to_bottom,#10b98120_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_30%,#000_50%,transparent_100%)]"></div>
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.05, 0.1, 0.05] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-20 left-20 w-96 h-96 bg-green-500 rounded-full blur-[100px]"
        ></motion.div>
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.05, 0.1, 0.05] }}
          transition={{ duration: 10, repeat: Infinity, delay: 2 }}
          className="absolute bottom-10 right-20 w-[600px] h-[600px] bg-emerald-500 rounded-full blur-[120px]"
        ></motion.div>
      </div>

      <div className="container mx-auto px-4 z-10">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-8">
          <div className="flex-1 text-right w-full z-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight text-gray-900">
                {heroContent.title} <br />
                <motion.span
                  className="bg-gradient-to-l from-green-500 to-emerald-600 bg-clip-text text-transparent inline-block pb-2"
                  animate={{ backgroundPosition: ["100% 50%", "0% 50%", "100% 50%"] }}
                  transition={{ duration: 5, repeat: Infinity }}
                  style={{ backgroundSize: "200% auto" }}
                >
                  {heroContent.highlight}
                </motion.span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-600 mb-10 max-w-2xl leading-relaxed">
                {heroContent.description}
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-start items-center lg:items-start mb-10">
                <Link
                  to="/restaurants"
                  className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-green-500 text-white rounded-2xl hover:bg-green-600 transition-all font-bold text-lg shadow-lg shadow-green-500/30"
                >
                  {heroContent.primaryCtaText}
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <Link
                  to="/map"
                  className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-white border border-gray-200 text-gray-900 rounded-2xl hover:bg-gray-50 hover:border-green-500/30 transition-all font-bold text-lg shadow-sm"
                >
                  {heroContent.secondaryCtaText}
                  <MapPin className="w-5 h-5 text-green-500" />
                </Link>
              </div>

              <div className="flex items-center gap-6 text-gray-600">
                <div className="flex -space-x-4 space-x-reverse">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-12 h-12 rounded-full border-2 border-white bg-gray-100 overflow-hidden shadow-sm"
                    >
                      <img
                        src={`https://i.pravatar.cc/100?img=${i + 10}`}
                        alt="user"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex flex-col">
                  <div className="flex text-green-500 mb-1">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <svg key={s} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                  <span className="text-sm font-medium">+50,000 زائر نشط</span>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="flex-1 w-full flex justify-center lg:justify-end relative perspective-[1200px] mt-10 lg:mt-0">
            <motion.div
              initial={{ opacity: 0, rotateY: 15, rotateX: 5, x: -30 }}
              animate={{ opacity: 1, rotateY: -10, rotateX: 5, x: 0 }}
              transition={{ duration: 1.5, type: "spring", bounce: 0.4 }}
              className="relative w-full max-w-[600px] h-[400px] bg-white rounded-xl border border-gray-200 shadow-2xl shadow-green-500/10 overflow-hidden transform-style-3d"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="bg-gray-100 px-4 py-3 flex items-center gap-2 border-b border-gray-200">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                <div className="mx-auto bg-white rounded-md px-3 py-1 flex items-center gap-2 text-xs text-gray-500 w-1/2 shadow-sm border border-gray-200">
                  <Search className="w-3 h-3" />
                  <span>neotaste.com/explore</span>
                </div>
              </div>

              <div className="relative w-full h-[calc(100%-48px)] bg-gray-50 overflow-hidden">
                <img
                  src={heroContent.imageUrl}
                  alt="Web App Interface"
                  className="w-full h-full object-cover opacity-90"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-white/80 via-white/20 to-transparent"></div>

                <motion.div
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8 }}
                  className="absolute top-6 left-6 right-6 bg-white rounded-lg shadow-lg border border-gray-100 p-3 flex items-center gap-3"
                >
                  <Search className="text-gray-400 w-5 h-5" />
                  <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-lg shadow-green-500/40 border-2 border-white text-white">
                    <MapPin className="w-6 h-6" />
                  </div>
                </motion.div>

                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 1 }}
                  className="absolute top-1/3 right-1/4 -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg border-2 border-green-500 text-green-500">
                    <MapPin className="w-5 h-5" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 1.2, duration: 0.5 }}
                  className="absolute bottom-6 left-6 bg-white rounded-xl p-3 border border-gray-100 shadow-xl flex gap-3 w-64"
                >
                  <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                    <img
                      src={heroContent.cardImageUrl}
                      className="w-full h-full object-cover"
                      alt="food"
                    />
                  </div>
                  <div>
                    <h4 className="text-gray-900 font-bold mb-1 text-sm">برجر ستيشن</h4>
                    <p className="text-green-600 text-xs mb-1 font-medium">خصم 20% اليوم</p>
                    <div className="flex items-center gap-1 text-[10px] text-gray-500">
                      <MapPin className="w-3 h-3" />
                      <span>على بُعد 2 كم</span>
                    </div>
                  </div>
                </motion.div>
              </div>

              <div className="absolute -inset-10 bg-green-500/10 blur-3xl -z-10 rounded-full"></div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
