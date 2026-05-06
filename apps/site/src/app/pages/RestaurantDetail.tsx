import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useParams, Link } from "react-router";
import {
  Star,
  MapPin,
  Phone,
  Clock,
  Navigation,
  ArrowRight,
  Percent,
  Info,
  UtensilsCrossed,
  QrCode,
  Download,
} from "lucide-react";
import QRCode from "qrcode";
import { type Restaurant } from "../data/restaurants";
import { publicApi } from "../lib/public-api";
import { getPublicAccessToken } from "../lib/public-session";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";

export function RestaurantDetail() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccess, setReviewSuccess] = useState("");
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [qrLoading, setQrLoading] = useState(false);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  async function loadRestaurantDetails(restaurantId: number) {
    setLoading(true);
    try {
      const data = await publicApi.getRestaurant(restaurantId);
      setRestaurant(data);
    } catch {
      setRestaurant(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!id) return;
    void loadRestaurantDetails(Number(id));
  }, [id]);

  const reviews = useMemo(() => restaurant?.reviews ?? [], [restaurant]);
  const openHoursLabel = useMemo(() => {
    if (!restaurant) return "غير محدد";
    if (restaurant.openingTime && restaurant.closingTime) {
      return `${restaurant.openingTime} - ${restaurant.closingTime}`;
    }
    return restaurant.openHours || "غير محدد";
  }, [restaurant]);

  useEffect(() => {
    if (!restaurant || typeof window === "undefined") return;

    const previewMenu = (restaurant.menu ?? [])
      .slice(0, 8)
      .map((item) => `${item.name} (${item.price})`)
      .join(" | ");
    const qrPayload = [
      `Mestric`,
      `Name: ${restaurant.name}`,
      `Rating: ${restaurant.rating.toFixed(1)}`,
      `Open: ${openHoursLabel}`,
      `Phone: ${restaurant.phone}`,
      `Address: ${restaurant.address}`,
      previewMenu ? `Menu: ${previewMenu}` : "",
      `URL: ${window.location.origin}/restaurant/${restaurant.id}`,
    ]
      .filter(Boolean)
      .join("\n");

    setQrLoading(true);
    void QRCode.toDataURL(qrPayload, {
      margin: 1,
      width: 220,
      color: {
        dark: "#111827",
        light: "#FFFFFF",
      },
    })
      .then((value) => {
        setQrCodeDataUrl(value);
      })
      .catch(() => {
        setQrCodeDataUrl("");
      })
      .finally(() => {
        setQrLoading(false);
      });
  }, [openHoursLabel, restaurant]);

  async function handleReviewSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!restaurant) return;

    const token = getPublicAccessToken();
    if (!token) {
      setReviewError("يرجى تسجيل الدخول أولاً لإضافة تقييم.");
      setReviewSuccess("");
      return;
    }

    setReviewSubmitting(true);
    setReviewError("");
    setReviewSuccess("");
    try {
      await publicApi.createRestaurantReview(
        restaurant.id,
        {
          rating: reviewRating,
          comment: reviewComment.trim() || undefined,
        },
        token,
      );
      await loadRestaurantDetails(restaurant.id);
      setReviewSuccess("تم حفظ تقييمك بنجاح.");
      setReviewComment("");
    } catch {
      setReviewError("تعذر حفظ التقييم. حاول مرة أخرى.");
    } finally {
      setReviewSubmitting(false);
    }
  }

  function downloadQrCode() {
    if (!qrCodeDataUrl || !restaurant) return;
    const anchor = document.createElement("a");
    anchor.href = qrCodeDataUrl;
    anchor.download = `restaurant-${restaurant.id}-qr.png`;
    anchor.click();
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-sm text-gray-500">جاري تحميل تفاصيل المكان...</div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-3xl text-gray-500 mb-4 font-bold">المطعم غير موجود</p>
          <Link to="/restaurants" className="text-green-500 hover:text-green-600 font-medium">
            العودة للمطاعم
          </Link>
        </div>
      </div>
    );
  }

  const backHref = isMobile ? `/map?restaurant=${restaurant.id}` : "/restaurants";

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <section className="relative h-[360px] md:h-[460px] overflow-hidden bg-gray-900">
        <motion.img
          initial={{ scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.2 }}
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/40 to-transparent"></div>

        <Link
          to={backHref}
          className="absolute top-24 right-4 md:right-8 flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white hover:bg-white/20 transition-all z-10"
        >
          <ArrowRight className="w-5 h-5" />
          <span className="font-medium">رجوع</span>
        </Link>

        <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
          <div className="container mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">{restaurant.name}</h1>
            <div className="flex flex-wrap items-center gap-4 text-white/90">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-2 rounded-full">
                <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                <span className="font-bold text-lg">{restaurant.rating.toFixed(1)}</span>
                <span className="text-sm opacity-80">({restaurant.totalReviews ?? 0})</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
                <MapPin className="w-4 h-4" />
                <span>{restaurant.distance}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full">
                <UtensilsCrossed className="w-4 h-4" />
                <span>{restaurant.priceRange}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 mt-8 md:mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-gradient-to-r from-green-50 to-emerald-100 border border-green-200 rounded-2xl p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-green-500">
                  <Percent className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-green-800">عرض خاص متاح</h3>
                  <p className="text-green-700">{restaurant.offer}</p>
                </div>
              </div>
            </div>

            <Tabs defaultValue="menu" className="w-full">
              <TabsList className="w-full sm:w-auto inline-flex p-1.5 bg-white border border-gray-200 rounded-2xl shadow-sm mb-8">
                <TabsTrigger value="menu" className="flex-1 sm:px-8 py-2.5 rounded-xl font-bold">
                  <UtensilsCrossed className="w-5 h-5 ml-2 inline-block" />
                  قائمة الطعام
                </TabsTrigger>
                <TabsTrigger value="about" className="flex-1 sm:px-8 py-2.5 rounded-xl font-bold">
                  <Info className="w-5 h-5 ml-2 inline-block" />
                  عن المكان
                </TabsTrigger>
                <TabsTrigger value="reviews" className="flex-1 sm:px-8 py-2.5 rounded-xl font-bold">
                  <Star className="w-5 h-5 ml-2 inline-block" />
                  التقييمات
                </TabsTrigger>
              </TabsList>

              <TabsContent value="menu">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {(restaurant.menu ?? []).map((item, index) => (
                    <div
                      key={`${item.name}-${index}`}
                      className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm"
                    >
                      <div className="h-44 overflow-hidden">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="p-4">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-bold text-gray-900">{item.name}</h3>
                          <span className="text-xs rounded-full bg-gray-100 px-2 py-1 text-gray-600">
                            {item.category || "عام"}
                          </span>
                        </div>
                        <p className="text-green-600 font-semibold mt-1">{item.price}</p>
                        {item.rating ? (
                          <p className="mt-1 text-xs text-amber-700">التقييم: {item.rating.toFixed(1)} / 5</p>
                        ) : null}
                        {item.description ? (
                          <p className="mt-2 text-xs leading-6 text-gray-500">{item.description}</p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                  {(restaurant.menu ?? []).length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-500 sm:col-span-2 text-center">
                      لا توجد عناصر متاحة في المنيو حالياً.
                    </div>
                  ) : null}
                </div>
              </TabsContent>

              <TabsContent value="about">
                <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">عن {restaurant.name}</h2>
                  <p className="text-gray-600 text-lg leading-relaxed">{restaurant.description}</p>
                </div>
              </TabsContent>

              <TabsContent value="reviews">
                <div className="space-y-5">
                  <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                    <h2 className="text-xl font-bold text-gray-900">التقييمات والتعليقات</h2>
                    <p className="text-sm text-gray-500 mt-1">
                      متوسط التقييم: {restaurant.rating.toFixed(1)} من 5 ({restaurant.totalReviews ?? 0} تقييم)
                    </p>
                  </div>

                  <form onSubmit={handleReviewSubmit} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
                    <h3 className="font-semibold text-gray-900">أضف تقييمك</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <label className="text-sm text-gray-600 sm:col-span-1">
                        التقييم
                        <select
                          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
                          value={reviewRating}
                          onChange={(e) => setReviewRating(Number(e.target.value))}
                        >
                          <option value={5}>5</option>
                          <option value={4}>4</option>
                          <option value={3}>3</option>
                          <option value={2}>2</option>
                          <option value={1}>1</option>
                        </select>
                      </label>
                      <label className="text-sm text-gray-600 sm:col-span-2">
                        تعليق
                        <textarea
                          className="mt-1 min-h-24 w-full rounded-lg border border-gray-300 px-3 py-2"
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="اكتب رأيك في التجربة..."
                        />
                      </label>
                    </div>
                    {reviewError ? <p className="text-sm text-red-600">{reviewError}</p> : null}
                    {reviewSuccess ? <p className="text-sm text-green-700">{reviewSuccess}</p> : null}
                    <button
                      type="submit"
                      disabled={reviewSubmitting}
                      className="rounded-xl bg-green-500 px-4 py-2.5 text-white font-bold hover:bg-green-600 disabled:opacity-60"
                    >
                      {reviewSubmitting ? "جاري الحفظ..." : "حفظ التقييم"}
                    </button>
                  </form>

                  <div className="space-y-3">
                    {reviews.map((review) => (
                      <div key={review.id} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="w-10 h-10 border border-gray-100">
                              <AvatarImage src={review.author.avatarUrl ?? ""} alt={review.author.fullName} />
                              <AvatarFallback className="bg-green-100 text-green-700 font-bold">
                                {review.author.fullName.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-semibold text-gray-900">{review.author.fullName}</p>
                              <p className="text-xs text-gray-500">
                                {new Date(review.createdAt).toLocaleDateString("ar-EG")}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 bg-yellow-50 px-2.5 py-1 rounded-lg">
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                            <span className="text-yellow-700 font-bold text-sm">{review.rating}</span>
                          </div>
                        </div>
                        <p className="text-gray-700 text-sm leading-7">{review.comment || "بدون تعليق"}</p>
                      </div>
                    ))}
                    {reviews.length === 0 ? (
                      <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-sm text-gray-500 text-center">
                        لا توجد تقييمات بعد. كن أول من يضيف تقييم.
                      </div>
                    ) : null}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <div className="sticky top-24 bg-white rounded-3xl p-6 border border-gray-100 shadow-xl shadow-gray-200/40 space-y-5">
              <h3 className="text-xl font-bold text-gray-900">معلومات التواصل</h3>

              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-green-600 mt-1" />
                <p className="text-gray-700">{restaurant.address}</p>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-blue-600 mt-1" />
                <a href={`tel:${restaurant.phone}`} className="text-gray-900 font-semibold" dir="ltr">
                  {restaurant.phone}
                </a>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-orange-600 mt-1" />
                <p className="text-gray-700">{openHoursLabel}</p>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <button className="w-full bg-green-500 text-white py-3 rounded-xl hover:bg-green-600 transition-all flex items-center justify-center gap-2 font-bold">
                  <Navigation className="w-5 h-5" />
                  احصل على الاتجاه
                </button>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 space-y-3">
                <div className="flex items-center gap-2 text-gray-900 font-semibold">
                  <QrCode className="w-4 h-4" />
                  Restaurant QR
                </div>
                {qrLoading ? (
                  <div className="h-[220px] w-full rounded-xl bg-white border border-dashed border-gray-300 flex items-center justify-center text-sm text-gray-500">
                    Generating QR...
                  </div>
                ) : qrCodeDataUrl ? (
                  <img
                    src={qrCodeDataUrl}
                    alt={`QR ${restaurant.name}`}
                    className="h-[220px] w-full rounded-xl border border-gray-200 bg-white object-contain p-2"
                  />
                ) : (
                  <div className="h-[220px] w-full rounded-xl bg-white border border-dashed border-gray-300 flex items-center justify-center text-sm text-gray-500">
                    QR unavailable
                  </div>
                )}
                <button
                  onClick={downloadQrCode}
                  disabled={!qrCodeDataUrl}
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download QR
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
