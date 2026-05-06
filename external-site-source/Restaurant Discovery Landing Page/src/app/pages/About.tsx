import { motion } from "motion/react";
import { Target, Users, Zap, Heart, Award, TrendingUp } from "lucide-react";
import { Link } from "react-router";

const values = [
  {
    icon: Target,
    title: "مهمتنا",
    description: "نسعى لربط الناس بأفضل تجارب الطعام من خلال عروض حصرية ومميزة",
    color: "from-green-400 to-emerald-500",
  },
  {
    icon: Users,
    title: "فريقنا",
    description: "فريق شغوف من الخبراء يعملون على تقديم أفضل تجربة للمستخدمين",
    color: "from-emerald-400 to-teal-500",
  },
  {
    icon: Zap,
    title: "الابتكار",
    description: "نستخدم أحدث التقنيات لتوفير تجربة سلسة وسريعة",
    color: "from-teal-400 to-cyan-500",
  },
  {
    icon: Heart,
    title: "الشغف",
    description: "نحب ما نقوم به ونسعى دائماً لتحسين تجربة عملائنا",
    color: "from-green-500 to-lime-500",
  },
];

const stats = [
  { number: "500+", label: "شريك موثوق", icon: Award },
  { number: "50k+", label: "مستخدم نشط", icon: Users },
  { number: "1M+", label: "عرض تم استخدامه", icon: TrendingUp },
  { number: "4.8", label: "تقييم المنصة", icon: Award },
];

export function About() {
  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden bg-white border-b border-gray-100">
        <div className="absolute inset-0 bg-gradient-to-br from-green-50 via-white to-emerald-50"></div>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-20 left-20 w-72 h-72 bg-green-200/40 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-emerald-200/40 rounded-full blur-3xl animate-pulse"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <motion.h1
              className="text-6xl md:text-8xl font-bold mb-8 text-gray-900"
            >
              من <span className="text-green-500">نحن؟</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-2xl text-gray-600 mb-8 leading-relaxed font-medium"
            >
              نحن <span className="text-green-600 font-bold">mstret</span> - منصتك الذكية لاكتشاف أفضل العروض والمطاعم والكافيهات في مدينتك
            </motion.p>
          </motion.div>
        </div>

        {/* Animated Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#10b98110_1px,transparent_1px),linear-gradient(to_bottom,#10b98110_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#fff_70%,transparent_110%)]"></div>
      </section>

      {/* Story Section */}
      <section className="py-24 relative bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-[3rem] p-12 border border-gray-100 shadow-xl shadow-green-500/5 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-50 rounded-bl-[5rem] -z-10"></div>
              <h2 className="text-4xl font-bold mb-6 text-gray-900">قصتنا</h2>
              <p className="text-xl text-gray-600 leading-relaxed mb-6 font-medium">
                بدأت <span className="text-green-600 font-bold">mstret</span> من فكرة بسيطة: جعل تجربة اكتشاف المطاعم والعروض أسهل وأكثر متعة.
                قررنا أن نجمع بين التكنولوجيا الحديثة وحب الطعام الجيد لإنشاء منصة ويب
                تساعد الناس على اكتشاف أفضل العروض في مدينتهم بضغطة زر.
              </p>
              <p className="text-xl text-gray-600 leading-relaxed font-medium">
                اليوم، نفخر بخدمة أكثر من 50,000 مستخدم والشراكة مع أكثر من 500 مطعم وكافيه
                في جميع أنحاء المنطقة. نحن لا نتوقف عن التطور والابتكار لتقديم أفضل تجربة ممكنة.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 relative bg-white border-t border-b border-gray-100">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-5xl font-bold mb-4 text-gray-900">
              <span className="bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">قيمنا</span> الأساسية
            </h2>
            <p className="text-xl text-gray-500 font-medium">ما يحركنا ويجعلنا مختلفين في كل تفصيلة</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-green-50 rounded-3xl blur-xl group-hover:bg-green-100 transition-all opacity-50"></div>
                <div className="relative bg-white rounded-3xl p-8 border border-gray-100 shadow-sm hover:shadow-xl hover:border-green-200 transition-all h-full text-center flex flex-col items-center">
                  <motion.div
                    whileHover={{ rotate: 360, scale: 1.1 }}
                    transition={{ duration: 0.6 }}
                    className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${value.color} flex items-center justify-center mb-6 shadow-md`}
                  >
                    <value.icon className="w-10 h-10 text-white" />
                  </motion.div>
                  <h3 className="text-2xl font-bold mb-3 text-gray-900">{value.title}</h3>
                  <p className="text-gray-500 font-medium leading-relaxed">{value.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 relative overflow-hidden bg-gray-50">
        <div className="absolute inset-0 bg-gradient-to-r from-green-50 to-emerald-50"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-white rounded-2xl blur-xl opacity-50 group-hover:opacity-100 transition-all shadow-sm"></div>
                <div className="relative bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-white text-center shadow-sm hover:shadow-md transition-all">
                  <stat.icon className="w-12 h-12 text-green-500 mx-auto mb-4" />
                  <div className="text-5xl font-black bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent mb-2">
                    {stat.number}
                  </div>
                  <div className="text-gray-600 font-bold">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative bg-white border-t border-gray-100">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative max-w-4xl mx-auto text-center"
          >
            <div className="absolute inset-0 bg-green-100 rounded-3xl blur-2xl opacity-50"></div>
            <div className="relative bg-white rounded-[3rem] p-12 border border-gray-100 shadow-2xl">
              <h2 className="text-4xl font-bold mb-6 text-gray-900">انضم إلى مجتمعنا</h2>
              <p className="text-xl text-gray-500 mb-8 font-medium">
                اكتشف آلاف العروض الحصرية واستمتع بأفضل تجارب الطعام
              </p>
              <Link
                to="/map"
                className="inline-flex items-center gap-3 px-10 py-5 bg-green-500 text-white font-bold rounded-full shadow-lg shadow-green-500/30 hover:bg-green-600 hover:scale-105 transition-all"
              >
                <span className="text-lg">ابدأ الاستكشاف الآن</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
