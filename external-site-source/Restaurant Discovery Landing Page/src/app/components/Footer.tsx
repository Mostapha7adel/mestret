import { motion } from "motion/react";
import { MapPin, Mail, Phone, Facebook, Instagram, Twitter } from "lucide-react";
import { Link } from "react-router";

export function Footer() {
  return (
    <footer className="bg-white text-gray-900 py-16 border-t border-gray-200 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-green-100 rounded-full blur-3xl opacity-50"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-50"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
              mstret
            </h3>
            <p className="text-gray-600 mb-4 leading-relaxed">
              منصتك المفضلة لاكتشاف أفضل العروض والمطاعم في مدينتك
            </p>
            <div className="flex gap-4">
              <motion.a
                whileHover={{ scale: 1.1 }}
                href="#"
                className="relative group"
              >
                <div className="absolute inset-0 bg-green-200 rounded-full blur-md opacity-0 group-hover:opacity-50 transition-opacity"></div>
                <div className="relative w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center border border-green-200 hover:bg-green-500 hover:text-white hover:shadow-lg hover:shadow-green-500/30 transition-all">
                  <Facebook className="w-5 h-5" />
                </div>
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.1 }}
                href="#"
                className="relative group"
              >
                <div className="absolute inset-0 bg-green-200 rounded-full blur-md opacity-0 group-hover:opacity-50 transition-opacity"></div>
                <div className="relative w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center border border-green-200 hover:bg-green-500 hover:text-white hover:shadow-lg hover:shadow-green-500/30 transition-all">
                  <Instagram className="w-5 h-5" />
                </div>
              </motion.a>
              <motion.a
                whileHover={{ scale: 1.1 }}
                href="#"
                className="relative group"
              >
                <div className="absolute inset-0 bg-green-200 rounded-full blur-md opacity-0 group-hover:opacity-50 transition-opacity"></div>
                <div className="relative w-10 h-10 bg-green-50 text-green-600 rounded-full flex items-center justify-center border border-green-200 hover:bg-green-500 hover:text-white hover:shadow-lg hover:shadow-green-500/30 transition-all">
                  <Twitter className="w-5 h-5" />
                </div>
              </motion.a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h4 className="text-lg font-bold mb-4 text-gray-900">روابط سريعة</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <Link to="/about" className="hover:text-green-500 transition-colors">
                  عن mstret
                </Link>
              </li>
              <li>
                <Link to="/" className="hover:text-green-500 transition-colors">
                  كيف يعمل
                </Link>
              </li>
              <li>
                <Link to="/restaurants" className="hover:text-green-500 transition-colors">
                  شركاؤنا
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-green-500 transition-colors">
                  الأسئلة الشائعة
                </Link>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h4 className="text-lg font-bold mb-4 text-gray-900">للشركاء</h4>
            <ul className="space-y-2 text-gray-600">
              <li>
                <a href="#" className="hover:text-green-500 transition-colors">
                  انضم كشريك
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-green-500 transition-colors">
                  لوحة التحكم
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-green-500 transition-colors">
                  التسعير
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-green-500 transition-colors">
                  الدعم الفني
                </a>
              </li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <h4 className="text-lg font-bold mb-4 text-gray-900">تواصل معنا</h4>
            <ul className="space-y-3 text-gray-600">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 mt-0.5 text-green-500 flex-shrink-0" />
                <span>القاهرة، مصر</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-green-500 flex-shrink-0" />
                <a href="mailto:info@mstret.com" className="hover:text-green-500 transition-colors">
                  info@mstret.com
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-green-500 flex-shrink-0" />
                <a href="tel:+201234567890" className="hover:text-green-500 transition-colors" dir="ltr">
                  +20 123 456 7890
                </a>
              </li>
            </ul>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="border-t border-gray-200 pt-8 text-center text-gray-500 text-sm"
        >
          <p>© 2026 mstret. جميع الحقوق محفوظة.</p>
        </motion.div>
      </div>
    </footer>
  );
}
