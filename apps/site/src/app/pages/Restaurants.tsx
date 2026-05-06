import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Search,
  Star,
  MapPin,
  Coffee,
  UtensilsCrossed,
  IceCream,
  Pizza,
  Filter,
  ArrowLeft,
} from "lucide-react";
import { Link, useLocation } from "react-router";
import { type Restaurant } from "../data/restaurants";
import { publicApi } from "../lib/public-api";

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
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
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

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setIsLoading(true);
        const data = await publicApi.listRestaurants({ limit: 200, sort: "rating" });
        if (!mounted) return;
        setRestaurants(data);
      } catch {
        if (!mounted) return;
        setLoadError("تعذر تحميل البيانات حالياً.");
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesFilter = selectedFilter === "all" || restaurant.type === selectedFilter;
    const matchesSearch =
      searchQuery === "" ||
      restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.cuisines.some((c) => c.includes(searchQuery));
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      <section className="relative overflow-hidden py-32">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1762087577613-978bf9066d39?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxicmlnaHQlMjBjYWZlJTIwcmVzdGF1cmFudCUyMGludGVyaW9yfGVufDF8fHx8MTc3NzIxOTgxNXww&ixlib=rb-4.1.0&q=80&w=1080"
            alt="Restaurants Banner"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-white/80 backdrop-blur-sm"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/80 to-gray-50"></div>
        </div>

        <div className="absolute inset-0 z-0">
          <div className="absolute top-10 left-10 h-64 w-64 animate-pulse rounded-full bg-green-200/50 blur-3xl"></div>
          <div className="absolute right-10 bottom-10 h-80 w-80 animate-pulse rounded-full bg-emerald-200/50 blur-3xl"></div>
        </div>

        <div className="container relative z-10 mx-auto px-4">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 text-center text-5xl font-bold text-gray-900 md:text-7xl"
          >
            اكتشف <span className="text-green-500">المطاعم والكافيهات</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mx-auto mb-8 max-w-2xl text-center text-xl font-medium text-gray-600"
          >
            أكثر من {restaurants.length} مطعم وكافيه بانتظارك لتقديم أفضل العروض والتجارب الفريدة.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mx-auto max-w-2xl"
          >
            <div className="relative rounded-full shadow-xl shadow-green-500/10">
              <Search className="absolute top-1/2 right-6 h-6 w-6 -translate-y-1/2 text-green-500" />
              <input
                type="text"
                placeholder="ابحث عن مطعم، كافيه، أو نوع مأكولات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-gray-200 bg-white py-5 pr-16 pl-6 text-lg font-medium text-gray-900 placeholder-gray-400 transition-all focus:border-transparent focus:ring-2 focus:ring-green-500 focus:outline-none"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="sticky top-20 z-40 border-b border-gray-200 bg-white/90 py-6 shadow-sm backdrop-blur-md">
        <div className="container mx-auto px-4">
          <div className="scrollbar-hide flex items-center gap-3 overflow-x-auto pb-2">
            <Filter className="ml-2 h-5 w-5 shrink-0 text-gray-400" />
            {filterTypes.map((filter) => {
              const Icon = filter.icon;
              return (
                <motion.button
                  key={filter.id}
                  onClick={() => setSelectedFilter(filter.id)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center gap-2 rounded-full border px-6 py-2.5 font-medium whitespace-nowrap transition-all ${
                    selectedFilter === filter.id
                      ? "border-green-500 bg-green-500 text-white shadow-md shadow-green-500/20"
                      : "border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:text-green-600"
                  }`}
                >
                  {Icon && <Icon className="h-4 w-4" />}
                  {filter.label}
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="container mx-auto px-4">
          {isLoading && <div className="mb-4 text-sm text-gray-500">جاري تحميل المطاعم...</div>}
          {loadError && (
            <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{loadError}</div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 flex items-center justify-between font-medium text-gray-500"
          >
            <span>{filteredRestaurants.length} نتيجة مطابقة</span>
          </motion.div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredRestaurants.map((restaurant, index) => {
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
                    className="group relative flex h-full flex-col"
                  >
                    <Link
                      to={restaurantHref}
                      className="relative flex flex-1 flex-col overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-sm transition-all hover:border-green-200 hover:shadow-xl"
                    >
                      <div className="relative h-64 overflow-hidden">
                        <motion.img
                          whileHover={{ scale: 1.05 }}
                          transition={{ duration: 0.8 }}
                          src={restaurant.image}
                          alt={restaurant.name}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-gray-900/80 via-transparent to-transparent"></div>

                        <div className="absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 shadow-sm backdrop-blur-sm">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-bold text-gray-900">{restaurant.rating}</span>
                        </div>

                        <div className="absolute right-4 bottom-4 flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-white backdrop-blur-sm">
                          <MapPin className="h-4 w-4" />
                          <span className="text-sm font-medium">{restaurant.distance}</span>
                        </div>
                      </div>

                      <div className="flex flex-1 flex-col p-6">
                        <div className="mb-2 flex items-start justify-between">
                          <h3 className="line-clamp-1 text-2xl font-bold text-gray-900">{restaurant.name}</h3>
                        </div>
                        <p className="mb-5 line-clamp-2 flex-1 text-sm leading-relaxed text-gray-500">
                          {restaurant.description}
                        </p>

                        <div className="mb-6 flex flex-wrap gap-2">
                          {restaurant.cuisines.slice(0, 3).map((cuisine, i) => (
                            <span
                              key={i}
                              className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600"
                            >
                              {cuisine}
                            </span>
                          ))}
                        </div>

                        <div className="mt-auto flex items-center justify-between rounded-2xl border border-green-100 bg-green-50 px-4 py-3">
                          <span className="text-sm font-bold text-green-700">{restaurant.offer}</span>
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-green-500 shadow-sm transition-colors group-hover:bg-green-500 group-hover:text-white">
                            <ArrowLeft className="h-4 w-4" />
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {filteredRestaurants.length === 0 && !isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="rounded-3xl border border-gray-100 bg-white py-20 text-center shadow-sm"
            >
              <div className="mb-4 text-6xl">🔍</div>
              <p className="mb-2 text-2xl font-bold text-gray-900">لم نجد نتائج</p>
              <p className="text-gray-500">جرّب كلمات بحث أخرى أو غيّر الفلاتر</p>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
