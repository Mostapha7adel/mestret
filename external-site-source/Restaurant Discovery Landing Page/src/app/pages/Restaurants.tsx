import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Star, MapPin, Coffee, UtensilsCrossed, IceCream, Pizza, Filter, ArrowLeft } from "lucide-react";
import { Link, useLocation } from "react-router";
import { mockRestaurants } from "../data/restaurants";

const filterTypes = [
  { id: "all", label: "الكل", icon: null },
  { id: "restaurant", label: "مطاعم", icon: UtensilsCrossed },
  { id: "cafe", label: "كافيهات", icon: Coffee },
  { id: "dessert", label: "حلويات", icon: IceCream },
  { id: "fastfood", label: "وجبات سريعة", icon: Pizza },
];

export function Restaurants() {
  const [selectedFilter, setSelectedFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const location = useLocation();

  useEffect(() => {
    const category = new URLSearchParams(location.search).get("category");
    if (category && filterTypes.some((filter) => filter.id === category)) {
      setSelectedFilter(category);
    } else {
      setSelectedFilter("all");
    }
  }, [location.search]);

  const filteredRestaurants = mockRestaurants.filter((restaurant) => {
    const matchesFilter = selectedFilter === "all" || restaurant.type === selectedFilter;
    const matchesSearch =
      searchQuery === "" ||
      restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.cuisines.some((c) => c.includes(searchQuery));
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Hero Header with Banner */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1762087577613-978bf9066d39?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxicmlnaHQlMjBjYWZlJTIwcmVzdGF1cmFudCUyMGludGVyaW9yfGVufDF8fHx8MTc3NzIxOTgxNXww&ixlib=rb-4.1.0&q=80&w=1080" 
            alt="Restaurants Banner" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/80 to-gray-50"></div>
        </div>

        <div className="absolute inset-0 z-0">
          <div className="absolute top-10 left-10 w-64 h-64 bg-green-200/50 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-emerald-200/50 rounded-full blur-3xl animate-pulse"></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-bold mb-6 text-center text-gray-900"
          >
            اكتشف <span className="text-green-500">المطاعم والكافيهات</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-gray-600 text-center mb-8 max-w-2xl mx-auto font-medium"
          >
            أكثر من {mockRestaurants.length} مطعم وكافيه بانتظارك لتقديم أفضل العروض والتجارب الفريدة.
          </motion.p>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="max-w-2xl mx-auto"
          >
            <div className="relative shadow-xl shadow-green-500/10 rounded-full">
              <Search className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 text-green-500" />
              <input
                type="text"
                placeholder="ابحث عن مطعم، كافيه، أو نوع مأكولات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-16 pl-6 py-5 bg-white border border-gray-200 rounded-full text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all text-lg font-medium"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Filters */}
      <section className="py-6 sticky top-20 z-40 bg-white/90 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            <Filter className="w-5 h-5 text-gray-400 flex-shrink-0 ml-2" />
            {filterTypes.map((filter) => {
              const Icon = filter.icon;
              return (
                <motion.button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-full whitespace-nowrap transition-all font-medium border ${
                    selectedFilter === filter.id
                      ? "bg-green-500 border-green-500 text-white shadow-md shadow-green-500/20"
                      : "bg-white border-gray-200 text-gray-600 hover:border-green-300 hover:text-green-600"
                  }`}
                >
                  {Icon && <Icon className="w-4 h-4" />}
                  {filter.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Restaurants Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 text-gray-500 font-medium flex items-center justify-between"
          >
            <span>{filteredRestaurants.length} نتيجة مطابقة</span>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {filteredRestaurants.map((restaurant, index) => (
                (() => {
                  const restaurantHref = isMobile
                    ? `/map?restaurant=${restaurant.id}`
                    : `/restaurant/${restaurant.id}`;

                  return (
                <motion.div
                  key={restaurant.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -8 }}
                  className="group relative h-full flex flex-col"
                >
                  <Link
                    to={restaurantHref}
                    className="relative flex flex-col flex-1 bg-white rounded-[2rem] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:border-green-200 transition-all"
                  >
                    <div className="relative h-64 overflow-hidden">
                      <motion.img
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.8 }}
                        src={restaurant.image}
                        alt={restaurant.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent"></div>
                      
                      {/* Rating Badge */}
                      <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span className="text-gray-900 font-bold text-sm">{restaurant.rating}</span>
                      </div>
                      
                      {/* Distance Badge */}
                      <div className="absolute bottom-4 right-4 flex items-center gap-1.5 text-white bg-black/40 backdrop-blur-sm px-3 py-1.5 rounded-full">
                        <MapPin className="w-4 h-4" />
                        <span className="text-sm font-medium">{restaurant.distance}</span>
                      </div>
                    </div>

                    <div className="p-6 flex flex-col flex-1">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-2xl font-bold text-gray-900 line-clamp-1">{restaurant.name}</h3>
                      </div>
                      <p className="text-gray-500 mb-5 line-clamp-2 text-sm leading-relaxed flex-1">{restaurant.description}</p>

                      <div className="flex flex-wrap gap-2 mb-6">
                        {restaurant.cuisines.slice(0, 3).map((cuisine, i) => (
                          <span
                            key={i}
                            className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium"
                          >
                            {cuisine}
                          </span>
                        ))}
                      </div>

                      <div className="bg-green-50 border border-green-100 px-4 py-3 rounded-2xl flex items-center justify-between mt-auto">
                        <span className="text-green-700 font-bold text-sm">{restaurant.offer}</span>
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shadow-sm text-green-500 group-hover:bg-green-500 group-hover:text-white transition-colors">
                          <ArrowLeft className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
                  );
                })()
              ))}
            </AnimatePresence>
          </div>

          {filteredRestaurants.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 bg-white rounded-3xl border border-gray-100 shadow-sm"
            >
              <div className="text-6xl mb-4">🔍</div>
              <p className="text-2xl text-gray-900 font-bold mb-2">لم نجد نتائج</p>
              <p className="text-gray-500">جرب البحث بكلمات أخرى أو قم بتغيير الفلاتر المحددة</p>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
