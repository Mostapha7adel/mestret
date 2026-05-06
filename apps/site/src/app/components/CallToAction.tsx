import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, UserPlus } from "lucide-react";
import { Link } from "react-router";
import { AUTH_EVENT_NAME, getStoredUser, hasStoredRestaurantSession } from "../lib/auth";
import { getPublicAccessToken } from "../lib/public-session";

export function CallToAction() {
  const [hasActiveAccount, setHasActiveAccount] = useState(false);

  useEffect(() => {
    const syncSessionState = () => {
      setHasActiveAccount(
        Boolean(getStoredUser()) ||
          hasStoredRestaurantSession() ||
          Boolean(getPublicAccessToken()),
      );
    };

    syncSessionState();
    window.addEventListener("storage", syncSessionState);
    window.addEventListener(AUTH_EVENT_NAME, syncSessionState);

    return () => {
      window.removeEventListener("storage", syncSessionState);
      window.removeEventListener(AUTH_EVENT_NAME, syncSessionState);
    };
  }, []);

  return (
    <section className="py-32 bg-gray-50 relative overflow-hidden text-center border-t border-gray-100">
      <div className="absolute inset-0 z-0">
        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.05, 0.1, 0.05] }}
          transition={{ duration: 6, repeat: Infinity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-green-400 rounded-full blur-[150px]"
        ></motion.div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-3xl mx-auto"
        >
          <h2 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900 leading-tight">
            هل أنت جاهز لتجربة <br />
            <span className="text-green-500">طعم جديد؟</span>
          </h2>
          <p className="text-xl text-gray-600 mb-10">
            انضم إلى منصتنا اليوم، استكشف آلاف المطاعم والكافيهات، واستمتع بأفضل العروض الحصرية.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link to="/restaurants" className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-all font-bold text-lg shadow-lg shadow-green-500/30">
              تصفح المطاعم الآن
              <ArrowLeft className="w-5 h-5" />
            </Link>
            {!hasActiveAccount ? (
              <Link to="/register" className="w-full sm:w-auto flex items-center justify-center gap-3 px-8 py-4 bg-white border border-gray-200 text-gray-900 rounded-xl hover:bg-gray-50 hover:border-green-500 transition-all font-bold text-lg shadow-sm">
                <UserPlus className="w-5 h-5 text-green-500" />
                إنشاء حساب جديد
              </Link>
            ) : null}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
