import { useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import {
  MapPin,
  Mail,
  Phone,
  Calendar,
  Star,
  Heart,
  MessageCircle,
  Edit,
  Camera,
  Settings,
  Eye,
} from "lucide-react";
import { EditProfileSheet } from "../components/EditProfileSheet";
import { ProfileSettingsSheet } from "../components/ProfileSettingsSheet";
import {
  clearStoredUser,
  getStoredUser,
  getStoredUserSettings,
  readFileAsDataUrl,
  saveStoredUser,
  saveStoredUserSettings,
  type AppUserProfile,
} from "../lib/auth";
import { useNavigate } from "react-router";

export function Profile() {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const navigate = useNavigate();
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const fallbackUser: AppUserProfile & { coverImage: string } = {
    name: "أحمد الحلبي",
    avatar: "",
    coverImage: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200",
    email: "ahmed@example.com",
    phone: "+963 944 222 678",
    location: "دمشق، سوريا",
    joinDate: "أبريل 2026",
    bio: "أحب اكتشاف المطاعم والكافيهات والعروض القريبة داخل المدينة.",
  };
  const [storedUser, setStoredUser] = useState(() => getStoredUser());
  const [userSettings, setUserSettings] = useState(() => getStoredUserSettings());
  const user = {
    ...fallbackUser,
    ...storedUser,
    coverImage: storedUser?.coverImage || fallbackUser.coverImage,
  };

  const stats = {
    reviews: 24,
    favorites: 12,
    visited: 35,
  };

  const recentReviews = [
    {
      id: 1,
      restaurant: "برجر هاوس",
      rating: 5,
      comment: "تجربة رائعة والطعام لذيذ جداً، البرجر طازج والبطاطس مقرمشة",
      date: "منذ يومين",
      image: "",
    },
    {
      id: 2,
      restaurant: "مطعم البحر المتوسط",
      rating: 4,
      comment: "مكان جميل وخدمة ممتازة، الأسماك طازجة جداً",
      date: "منذ أسبوع",
      image: "",
    },
  ];

  const favoriteRestaurants = [
    { id: 1, name: "برجر هاوس", cuisine: "فاست فود", image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800" },
    { id: 2, name: "مطعم البحر المتوسط", cuisine: "مأكولات بحرية", image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800" },
    { id: 3, name: "حلويات السعادة", cuisine: "حلويات", image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800" },
  ];

  const visibilityLabel = userSettings.profileVisibility === "public" ? "عام" : "خاص";
  const languageLabel = userSettings.language === "ar" ? "العربية" : "English";

  function handleProfileSave(nextUser: Pick<AppUserProfile, "name" | "email" | "phone" | "location" | "bio">) {
    const mergedUser = {
      ...user,
      ...nextUser,
    };
    saveStoredUser(mergedUser);
    setStoredUser(mergedUser);
  }

  function handleSettingsSave(nextSettings: ReturnType<typeof getStoredUserSettings>) {
    saveStoredUserSettings(nextSettings);
    setUserSettings(nextSettings);
  }

  function handleLogout() {
    clearStoredUser();
    navigate("/");
  }

  async function handleImageChange(
    field: "avatar" | "coverImage",
    e: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    const dataUrl = await readFileAsDataUrl(file);
    const mergedUser = {
      ...user,
      [field]: dataUrl,
    };

    saveStoredUser(mergedUser);
    setStoredUser(mergedUser);
    e.target.value = "";
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative">
        <div className="h-80 bg-gradient-to-r from-green-400 to-emerald-500 relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff20_1px,transparent_1px),linear-gradient(to_bottom,#ffffff20_1px,transparent_1px)] bg-[size:2rem_2rem]"></div>
          <img
            src={user.coverImage || ""}
            alt="Cover"
            className="w-full h-full object-cover relative z-10"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <Button
            variant="outline"
            size="sm"
            className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm z-20 border-white/50 hover:bg-white text-gray-800"
            onClick={() => coverInputRef.current?.click()}
          >
            <Camera className="w-4 h-4 ml-2" />
            تغيير صورة الغلاف
          </Button>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => void handleImageChange("coverImage", e)}
          />
        </div>

        <div className="max-w-6xl mx-auto px-4">
          <div className="relative -mt-20 mb-6 z-30">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
              <div className="relative group">
                <Avatar className="w-40 h-40 border-4 border-white shadow-xl bg-white">
                  <AvatarImage src={user.avatar} alt={user.name} />
                  <AvatarFallback className="text-4xl bg-gradient-to-br from-green-400 to-emerald-500 text-white font-bold">
                    {user.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <Button
                  size="icon"
                  className="absolute bottom-2 left-2 rounded-full bg-white text-gray-700 hover:bg-gray-100 hover:text-green-600 w-10 h-10 shadow-md border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => avatarInputRef.current?.click()}
                >
                  <Camera className="w-5 h-5" />
                </Button>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleImageChange("avatar", e)}
                />
              </div>

              <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{user.name}</h1>
                    <p className="text-gray-600 text-lg">{user.bio}</p>
                    <div className="flex flex-wrap gap-6 mt-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
                        <MapPin className="w-4 h-4 text-green-500" />
                        {user.location}
                      </div>
                      <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
                        <Calendar className="w-4 h-4 text-green-500" />
                        انضم {user.joinDate}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => setIsEditOpen(true)}
                      className="bg-green-500 hover:bg-green-600 text-white"
                    >
                      <Edit className="w-4 h-4 ml-2" />
                      تعديل الملف الشخصي
                    </Button>
                    <Button
                      variant="outline"
                      className="border-gray-200 text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsPreviewOpen(true)}
                    >
                      <Eye className="w-4 h-4 ml-2" />
                      رؤية كزائر
                    </Button>
                    <Button
                      variant="outline"
                      className="border-gray-200 text-gray-700 hover:bg-gray-100"
                      onClick={() => setIsSettingsOpen(true)}
                    >
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6 mt-8 pt-8 border-t border-gray-100">
                  <div className="text-center group">
                    <div className="text-3xl font-bold text-gray-900 group-hover:text-green-500 transition-colors">{stats.reviews}</div>
                    <div className="text-sm font-medium text-gray-500 mt-1 uppercase tracking-wider">تقييم</div>
                  </div>
                  <div className="text-center group border-x border-gray-100">
                    <div className="text-3xl font-bold text-gray-900 group-hover:text-green-500 transition-colors">{stats.favorites}</div>
                    <div className="text-sm font-medium text-gray-500 mt-1 uppercase tracking-wider">مفضلة</div>
                  </div>
                  <div className="text-center group">
                    <div className="text-3xl font-bold text-gray-900 group-hover:text-green-500 transition-colors">{stats.visited}</div>
                    <div className="text-sm font-medium text-gray-500 mt-1 uppercase tracking-wider">زيارة</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="reviews" className="mb-12">
            <TabsList className="w-full sm:w-auto inline-flex p-1.5 bg-white border border-gray-100 rounded-2xl shadow-sm">
              <TabsTrigger value="reviews" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-medium transition-all">
                التقييمات
              </TabsTrigger>
              <TabsTrigger value="favorites" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-medium transition-all">
                المفضلة
              </TabsTrigger>
              <TabsTrigger value="about" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-medium transition-all">
                حول
              </TabsTrigger>
            </TabsList>

            <TabsContent value="reviews" className="space-y-6 mt-8">
              {recentReviews.map((review) => (
                <Card key={review.id} className="border-0 shadow-sm hover:shadow-md transition-shadow duration-300 rounded-2xl overflow-hidden bg-white/70 backdrop-blur-sm">
                  <CardContent className="p-6 md:p-8">
                    <div className="flex flex-col sm:flex-row items-start gap-6">
                      <Avatar className="w-14 h-14 ring-4 ring-green-50 shrink-0">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback className="bg-gradient-to-br from-green-400 to-emerald-500 text-white font-bold text-xl">
                          {user.name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 w-full">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
                          <div>
                            <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                              {user.name}
                              <span className="text-gray-400 text-sm font-normal">قيّم</span>
                              <span className="text-green-600 font-medium">{review.restaurant}</span>
                            </h3>
                          </div>
                          <span className="text-sm font-medium text-gray-400 bg-gray-50 px-3 py-1 rounded-full whitespace-nowrap">{review.date}</span>
                        </div>
                        <div className="flex items-center gap-1 mb-4 bg-green-50 w-fit px-3 py-1.5 rounded-full">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < review.rating
                                  ? "fill-green-500 text-green-500"
                                  : "text-green-200"
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-gray-700 text-lg leading-relaxed">{review.comment}</p>
                        <div className="flex items-center gap-6 mt-6 pt-6 border-t border-gray-100">
                          <button className="flex items-center gap-2 text-gray-500 hover:text-green-600 font-medium transition-colors group">
                            <div className="p-2 rounded-full bg-gray-50 group-hover:bg-green-50 transition-colors">
                              <Heart className="w-4 h-4" />
                            </div>
                            <span>إعجاب</span>
                          </button>
                          <button className="flex items-center gap-2 text-gray-500 hover:text-green-600 font-medium transition-colors group">
                            <div className="p-2 rounded-full bg-gray-50 group-hover:bg-green-50 transition-colors">
                              <MessageCircle className="w-4 h-4" />
                            </div>
                            <span>تعليق</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="favorites" className="mt-8">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteRestaurants.map((restaurant) => (
                  <Card key={restaurant.id} className="overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-sm rounded-2xl group cursor-pointer bg-white">
                    <div className="h-56 bg-gradient-to-br from-green-100 to-emerald-50 relative overflow-hidden">
                      <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity z-10"></div>
                      <img
                        src={restaurant.image || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800"}
                        alt={restaurant.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <div className="absolute top-4 right-4 z-20">
                        <div className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm text-red-500 hover:bg-red-50 transition-colors">
                          <Heart className="w-5 h-5 fill-current" />
                        </div>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <h3 className="font-bold text-xl text-gray-900 group-hover:text-green-600 transition-colors">
                        {restaurant.name}
                      </h3>
                      <Badge variant="secondary" className="mt-3 bg-green-50 text-green-700 hover:bg-green-100 px-3 py-1 font-medium">
                        {restaurant.cuisine}
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="about" className="mt-8">
                <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white/80 backdrop-blur-sm">
                  <CardContent className="p-8">
                    <h2 className="text-2xl font-bold text-gray-900 mb-8">المعلومات الشخصية</h2>
                    <div className="space-y-6 max-w-2xl">
                    <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-100">
                      <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Mail className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-500 mb-1">البريد الإلكتروني</div>
                        <div className="text-lg font-bold text-gray-900">{user.email}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-100">
                      <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <Phone className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-500 mb-1">رقم الهاتف</div>
                        <div className="text-lg font-bold text-gray-900" dir="ltr">{user.phone}</div>
                      </div>
                    </div>
                    
                      <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-100">
                        <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <MapPin className="w-6 h-6" />
                        </div>
                      <div>
                        <div className="text-sm font-medium text-gray-500 mb-1">الموقع</div>
                        <div className="text-lg font-bold text-gray-900">{user.location}</div>
                        </div>
                      </div>

                      <div className="grid gap-4 pt-2 md:grid-cols-2">
                        <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                          <div className="mb-1 text-sm font-medium text-gray-500">ظهور الملف الشخصي</div>
                          <div className="text-lg font-bold text-gray-900">{visibilityLabel}</div>
                        </div>
                        <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                          <div className="mb-1 text-sm font-medium text-gray-500">لغة التطبيق</div>
                          <div className="text-lg font-bold text-gray-900">{languageLabel}</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
        </div>
      </div>

      <EditProfileSheet
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        onSave={handleProfileSave}
        user={user}
      />
      <ProfileSettingsSheet
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        onSave={handleSettingsSave}
        onLogout={handleLogout}
        settings={userSettings}
      />
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-2xl rounded-3xl border-0 p-0 overflow-hidden">
          <div className="relative h-48 bg-gradient-to-r from-green-400 to-emerald-500">
            <img
              src={user.coverImage || ""}
              alt={user.name}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
          <div className="px-6 pb-6">
            <div className="-mt-16 mb-6 flex items-end gap-4">
              <Avatar className="h-28 w-28 border-4 border-white shadow-lg">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-gradient-to-br from-green-400 to-emerald-500 text-3xl font-bold text-white">
                  {user.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="pb-3">
                <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                <p className="mt-1 text-gray-500">{user.location}</p>
              </div>
            </div>
            <DialogHeader className="mb-4 text-right">
              <DialogTitle className="text-right text-xl">معاينة الملف العام</DialogTitle>
              <DialogDescription className="text-right text-base">
                هذا هو الجزء الذي يمكن عرضه للزوار عند مشاركة حسابك.
              </DialogDescription>
            </DialogHeader>
            <p className="mb-4 text-base leading-7 text-gray-600">{user.bio}</p>
            <div className="mb-4 flex flex-wrap gap-3">
              <Badge className="bg-green-50 text-green-700 hover:bg-green-50">{visibilityLabel}</Badge>
              <Badge variant="outline" className="border-gray-200 text-gray-700">
                {languageLabel}
              </Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.reviews}</div>
                <div className="mt-1 text-sm text-gray-500">تقييم</div>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.favorites}</div>
                <div className="mt-1 text-sm text-gray-500">مفضلة</div>
              </div>
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{stats.visited}</div>
                <div className="mt-1 text-sm text-gray-500">زيارة</div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
