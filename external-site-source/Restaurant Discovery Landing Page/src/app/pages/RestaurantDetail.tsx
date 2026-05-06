import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useParams, Link } from "react-router";
import { Star, MapPin, Phone, Clock, Navigation, ArrowRight, Percent, Info, UtensilsCrossed, X, ShoppingBag } from "lucide-react";
import { mockRestaurants } from "../data/restaurants";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";

export function RestaurantDetail() {
  const { id } = useParams();
  const restaurant = mockRestaurants.find((r) => r.id === Number(id));
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  // Add mock reviews data
  const mockReviews = [
    { id: 1, author: "محمد عبدالله", avatar: "https://i.pravatar.cc/150?u=1", rating: 5, date: "قبل يومين", comment: "تجربة ممتازة والطعام لذيذ جداً! أنصح به بشدة." },
    { id: 2, author: "سارة أحمد", avatar: "https://i.pravatar.cc/150?u=2", rating: 4, date: "قبل أسبوع", comment: "الخدمة سريعة والمكان نظيف، لكن الأسعار مرتفعة قليلاً." },
    { id: 3, author: "خالد سعيد", avatar: "https://i.pravatar.cc/150?u=3", rating: 5, date: "قبل أسبوعين", comment: "أفضل مطعم جربته في المنطقة، الأطباق مبتكرة والجو العام رائع." }
  ];

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-4xl text-gray-500 mb-4 font-bold">المطعم غير موجود</p>
          <Link
            to="/restaurants"
            className="text-green-500 hover:text-green-600 transition-colors font-medium"
          >
            العودة للمطاعم
          </Link>
        </div>
      </div>
    );
  }

  const backHref = isMobile ? `/map?restaurant=${restaurant.id}` : "/restaurants";

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Hero Section */}
      <section className="relative h-[400px] md:h-[500px] overflow-hidden bg-gray-900">
        <motion.img
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5 }}
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>

        {/* Back Button */}
        <Link
          to={backHref}
          className="absolute top-24 right-4 md:right-8 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white hover:bg-white/20 transition-all z-10"
        >
          <ArrowRight className="w-5 h-5" />
          <span className="font-medium">رجوع</span>
        </Link>

        {/* Content Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="max-w-4xl"
            >
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="px-4 py-1.5 bg-green-500 text-white rounded-full text-sm font-bold shadow-lg shadow-green-500/20">مفتوح الآن</span>
                {restaurant.cuisines.slice(0, 2).map((c, i) => (
                  <span key={i} className="px-4 py-1.5 bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-medium border border-white/10">{c}</span>
                ))}
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 drop-shadow-md">{restaurant.name}</h1>
              
              <div className="flex flex-wrap items-center gap-6 text-white/90">
                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-2 rounded-full">
                  <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold text-lg">{restaurant.rating}</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <span className="bg-white/20 p-1.5 rounded-full"><UtensilsCrossed className="w-4 h-4" /></span>
                  <span className="text-xl tracking-widest">{restaurant.priceRange}</span>
                </div>
                <div className="flex items-center gap-2 font-medium">
                  <span className="bg-white/20 p-1.5 rounded-full"><MapPin className="w-4 h-4" /></span>
                  <span>{restaurant.distance}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="container mx-auto px-4 mt-8 md:mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column (Content) */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Offer Banner */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-gradient-to-r from-green-50 to-emerald-100 border border-green-200 rounded-2xl p-4 md:p-6 flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-green-500 shrink-0">
                  <Percent className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-green-800 text-lg">عرض خاص متاح</h3>
                  <p className="text-green-600 font-medium">{restaurant.offer}</p>
                </div>
              </div>
            </motion.div>

            {/* Tabs */}
            <Tabs defaultValue="menu" className="w-full">
              <TabsList className="w-full sm:w-auto inline-flex p-1.5 bg-white border border-gray-200 rounded-2xl shadow-sm mb-8">
                <TabsTrigger value="menu" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-bold transition-all text-gray-600">
                  <UtensilsCrossed className="w-5 h-5 ml-2 inline-block" />
                  قائمة الطعام
                </TabsTrigger>
                <TabsTrigger value="about" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-bold transition-all text-gray-600">
                  <Info className="w-5 h-5 ml-2 inline-block" />
                  عن المطعم
                </TabsTrigger>
                <TabsTrigger value="reviews" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-bold transition-all text-gray-600">
                  <Star className="w-5 h-5 ml-2 inline-block" />
                  التقييمات
                </TabsTrigger>
              </TabsList>

              <TabsContent value="menu" className="mt-0 focus:outline-none">
                {restaurant.menu && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-gray-900">أبرز الأطباق</h2>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {restaurant.menu.map((item, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          whileHover={{ y: -5 }}
                          onClick={() => setSelectedItem(item)}
                          className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:border-green-200 transition-all cursor-pointer group"
                        >
                          <div className="h-48 overflow-hidden relative">
                            <motion.img
                              whileHover={{ scale: 1.05 }}
                              transition={{ duration: 0.4 }}
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-xl shadow-sm">
                              <span className="font-bold text-gray-900">{item.price}</span>
                            </div>
                          </div>
                          <div className="p-5">
                            <h3 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-green-600 transition-colors">{item.name}</h3>
                            <p className="text-gray-500 text-sm line-clamp-2 leading-relaxed">
                              طبق مميز محضر بأجود المكونات الطازجة والبهارات المختارة بعناية لتقديم تجربة طعم لا تُنسى.
                            </p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </TabsContent>

              <TabsContent value="about" className="space-y-8 mt-0 focus:outline-none">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm"
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">عن {restaurant.name}</h2>
                  <p className="text-gray-600 text-lg leading-relaxed">{restaurant.description}</p>
                  
                  <h3 className="text-xl font-bold text-gray-900 mt-8 mb-4">أنواع المأكولات</h3>
                  <div className="flex flex-wrap gap-2">
                    {restaurant.cuisines.map((cuisine, index) => (
                      <span
                        key={index}
                        className="px-5 py-2 bg-gray-50 text-gray-700 rounded-full font-medium border border-gray-100"
                      >
                        {cuisine}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </TabsContent>
              
              <TabsContent value="reviews" className="mt-0 focus:outline-none">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 mb-1">آراء الزوار</h2>
                      <p className="text-gray-500 text-sm font-medium">بناءً على {mockReviews.length} تقييمات موثقة</p>
                    </div>
                    <button className="bg-green-50 text-green-600 hover:bg-green-100 font-bold px-6 py-3 rounded-xl transition-colors">
                      إضافة تقييم
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    {mockReviews.map((review, index) => (
                      <motion.div 
                        key={review.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:border-green-200 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-4">
                            <Avatar className="w-12 h-12 border-2 border-gray-50">
                              <AvatarImage src={review.avatar} alt={review.author} />
                              <AvatarFallback className="bg-green-100 text-green-700 font-bold">
                                {review.author.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h4 className="text-gray-900 font-bold">{review.author}</h4>
                              <span className="text-gray-500 text-xs font-medium">{review.date}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-lg">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="text-yellow-700 font-bold text-sm">{review.rating}</span>
                          </div>
                        </div>
                        <p className="text-gray-600 text-base leading-relaxed">{review.comment}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column (Sidebar) */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="sticky top-24"
            >
              <div className="bg-white rounded-3xl p-6 md:p-8 border border-gray-100 shadow-xl shadow-gray-200/40 space-y-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">معلومات التواصل</h3>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">العنوان</p>
                    <p className="text-gray-900 font-bold leading-relaxed">{restaurant.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">رقم الهاتف</p>
                    <a
                      href={`tel:${restaurant.phone}`}
                      className="text-gray-900 font-bold hover:text-green-600 transition-colors"
                      dir="ltr"
                    >
                      {restaurant.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500 mb-1">ساعات العمل</p>
                    <p className="text-gray-900 font-bold">{restaurant.openHours}</p>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-gray-100">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-green-500 text-white py-4 rounded-xl shadow-lg shadow-green-500/30 hover:bg-green-600 transition-all flex items-center justify-center gap-2 font-bold text-lg"
                  >
                    <Navigation className="w-5 h-5" />
                    احصل على الاتجاه
                  </motion.button>

                  <Link
                    to="/map"
                    className="block mt-3 w-full bg-white border-2 border-gray-100 text-gray-700 py-3.5 rounded-xl hover:bg-gray-50 hover:border-gray-200 transition-all text-center font-bold"
                  >
                    عرض على الخريطة
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* Item Detail Modal */}
      <AnimatePresence>
        {selectedItem && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              >
                <div className="relative h-64 sm:h-80 shrink-0">
                  <img src={selectedItem.image} alt={selectedItem.name} className="w-full h-full object-cover" />
                  <button 
                    onClick={() => setSelectedItem(null)}
                    className="absolute top-4 left-4 w-10 h-10 bg-white/50 backdrop-blur-md rounded-full flex items-center justify-center text-gray-900 hover:bg-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="p-6 md:p-8 overflow-y-auto">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-3xl font-bold text-gray-900">{selectedItem.name}</h3>
                    <span className="text-2xl font-bold text-green-600 bg-green-50 px-4 py-1 rounded-xl shrink-0">{selectedItem.price}</span>
                  </div>
                  
                  <p className="text-gray-600 text-lg leading-relaxed mb-6">
                    طبق مميز محضر بأجود المكونات الطازجة والبهارات المختارة بعناية لتقديم تجربة طعم لا تُنسى. يتميز هذا الطبق بمذاقه الفريد الذي يجمع بين الأصالة والحداثة.
                  </p>
                  
                  <div className="space-y-4">
                    <h4 className="font-bold text-gray-900 text-lg">المكونات الأساسية</h4>
                    <div className="flex flex-wrap gap-2">
                      {["لحم طازج", "بهارات خاصة", "خضروات موسمية", "زيت زيتون", "مكسرات"].map((ingredient, i) => (
                        <span key={i} className="px-3 py-1.5 bg-gray-50 text-gray-700 rounded-lg text-sm border border-gray-100 font-medium">
                          {ingredient}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-8 pt-6 border-t border-gray-100 flex gap-4">
                    <button className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors">
                      <ShoppingBag className="w-5 h-5" />
                      إضافة للطلب
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
