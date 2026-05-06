import { useEffect, useRef, useState } from "react";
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
  Edit,
  Camera,
  Settings,
  Eye,
  LocateFixed,
  Loader2,
} from "lucide-react";
import { EditProfileSheet } from "../components/EditProfileSheet";
import { ProfileSettingsSheet } from "../components/ProfileSettingsSheet";
import {
  clearStoredUser,
  getDefaultUserSettings,
  getStoredUser,
  getStoredUserSettings,
  readFileAsDataUrl,
  saveStoredUser,
  saveStoredUserSettings,
  type AppUserProfile,
} from "../lib/auth";
import { useNavigate } from "react-router";
import axios from "axios";
import { clearPublicSession, getPublicAccessToken } from "../lib/public-session";
import { publicAuthApi } from "../lib/public-api";

type ProfileStats = {
  reviews: number;
  favorites: number;
  visited: number;
};

type ProfileViewModel = AppUserProfile & {
  coverImage: string;
};

const FALLBACK_COVER =
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200";

export function Profile() {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [stats, setStats] = useState<ProfileStats>({ reviews: 0, favorites: 0, visited: 0 });
  const [storedUser, setStoredUser] = useState<ProfileViewModel | null>(() => {
    const current = getStoredUser();
    if (!current) return null;
    return { ...current, coverImage: current.coverImage || FALLBACK_COVER };
  });
  const [userSettings, setUserSettings] = useState(() => getStoredUserSettings());
  const navigate = useNavigate();
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const user: ProfileViewModel = storedUser ?? {
    name: "مستخدم",
    avatar: "",
    coverImage: FALLBACK_COVER,
    email: "",
    phone: "",
    location: "غير محدد",
    joinDate: new Date().toLocaleDateString("ar-SA", { month: "long", year: "numeric" }),
    bio: "",
  };

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      const token = getPublicAccessToken();
      if (!token) {
        setLoading(false);
        setError("يرجى تسجيل الدخول أولاً.");
        return;
      }

      try {
        const data = await publicAuthApi.me(token);
        if (!active) return;
        const mapped: ProfileViewModel = {
          name: data.fullName,
          avatar: data.avatarUrl || "",
          coverImage: data.coverImageUrl || FALLBACK_COVER,
          email: data.email,
          phone: data.phone || "",
          location: data.location || "غير محدد",
          joinDate: new Date(data.createdAt).toLocaleDateString("ar-SA", {
            month: "long",
            year: "numeric",
          }),
          bio: data.bio || "لا يوجد وصف شخصي حتى الآن",
        };
        saveStoredUser(mapped);
        setStoredUser(mapped);
        setStats(data.stats);
        setError("");
      } catch (error) {
        if (!active) return;
        if (
          (error instanceof Error && error.message === "UNAUTHORIZED") ||
          (axios.isAxiosError(error) && error.response?.status === 401)
        ) {
          clearPublicSession();
          clearStoredUser();
          navigate("/login");
          return;
        }
        setError("تعذر تحميل بيانات البروفايل.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const visibilityLabel = userSettings.profileVisibility === "public" ? "عام" : "خاص";
  const languageLabel = userSettings.language === "ar" ? "العربية" : "English";

  async function updateRemoteProfile(payload: {
    fullName?: string;
    email?: string;
    phone?: string;
    location?: string;
    bio?: string;
    avatarUrl?: string;
    coverImageUrl?: string;
  }) {
    const token = getPublicAccessToken() ?? undefined;
    return publicAuthApi.updateMe(token, payload);
  }

  async function getCurrentPosition(): Promise<GeolocationPosition> {
    if (!navigator.geolocation) {
      throw new Error("Geolocation is not supported");
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 30000,
      });
    });
  }

  async function reverseGeocode(lat: number, lng: number): Promise<string> {
    const fallback = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=ar`,
      );
      if (!response.ok) return fallback;
      const data = (await response.json()) as { display_name?: string };
      return data.display_name?.trim() || fallback;
    } catch {
      return fallback;
    }
  }

  async function detectLocationAddress(): Promise<string> {
    const position = await getCurrentPosition();
    return reverseGeocode(position.coords.latitude, position.coords.longitude);
  }

  async function handleAutoDetectAndSaveLocation() {
    setError("");
    setGpsLoading(true);
    try {
      const detectedLocation = await detectLocationAddress();
      const updated = await updateRemoteProfile({ location: detectedLocation });
      const merged: ProfileViewModel = {
        ...user,
        location: updated.location || detectedLocation,
      };
      saveStoredUser(merged);
      setStoredUser(merged);
    } catch {
      setError("تعذر تحديد الموقع تلقائيًا. فعّل إذن الموقع وجرب مرة أخرى.");
    } finally {
      setGpsLoading(false);
    }
  }

  async function handleProfileSave(nextUser: Pick<AppUserProfile, "name" | "email" | "phone" | "location" | "bio">) {
    try {
      const updated = await updateRemoteProfile({
        fullName: nextUser.name,
        email: nextUser.email,
        phone: nextUser.phone,
        location: nextUser.location,
        bio: nextUser.bio,
      });
      const merged: ProfileViewModel = {
        ...user,
        name: updated.fullName,
        email: updated.email,
        phone: updated.phone || "",
        location: updated.location || "غير محدد",
        bio: updated.bio || "",
      };
      saveStoredUser(merged);
      setStoredUser(merged);
    } catch {
      setError("تعذر حفظ التعديلات.");
    }
  }

  function handleSettingsSave(nextSettings: ReturnType<typeof getDefaultUserSettings>) {
    saveStoredUserSettings(nextSettings);
    setUserSettings(nextSettings);
  }

  function handleLogout() {
    clearPublicSession();
    clearStoredUser();
    navigate("/");
  }

  async function handleImageChange(field: "avatar" | "coverImage", e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const dataUrl = await readFileAsDataUrl(file);
      if (field === "avatar") {
        await updateRemoteProfile({ avatarUrl: dataUrl });
      } else {
        await updateRemoteProfile({ coverImageUrl: dataUrl });
      }

      const merged = {
        ...user,
        [field]: dataUrl,
      };
      saveStoredUser(merged);
      setStoredUser(merged);
    } catch {
      setError("تعذر تحديث الصورة.");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {loading ? (
        <div className="mx-auto max-w-3xl p-10 text-center text-gray-500">جاري تحميل البروفايل...</div>
      ) : null}
      {error ? (
        <div className="mx-auto mt-6 max-w-3xl rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="relative">
        <div className="h-80 bg-gradient-to-r from-green-400 to-emerald-500 relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff20_1px,transparent_1px),linear-gradient(to_bottom,#ffffff20_1px,transparent_1px)] bg-[size:2rem_2rem]"></div>
          <img src={user.coverImage || ""} alt="Cover" className="w-full h-full object-cover relative z-10" />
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
                    <Button onClick={() => setIsEditOpen(true)} className="bg-green-500 hover:bg-green-600 text-white">
                      <Edit className="w-4 h-4 ml-2" />
                      تعديل الملف الشخصي
                    </Button>
                    <Button
                      variant="outline"
                      className="border-gray-200 text-gray-700 hover:bg-gray-100"
                      onClick={() => void handleAutoDetectAndSaveLocation()}
                      disabled={gpsLoading}
                    >
                      {gpsLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                          جاري تحديد موقعي
                        </>
                      ) : (
                        <>
                          <LocateFixed className="w-4 h-4 ml-2" />
                          تحديد موقعي
                        </>
                      )}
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
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900">{stats.reviews}</div>
                    <div className="text-sm font-medium text-gray-500 mt-1">تقييم</div>
                  </div>
                  <div className="text-center border-x border-gray-100">
                    <div className="text-3xl font-bold text-gray-900">{stats.favorites}</div>
                    <div className="text-sm font-medium text-gray-500 mt-1">مفضلة</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900">{stats.visited}</div>
                    <div className="text-sm font-medium text-gray-500 mt-1">زيارة</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="about" className="mb-12">
            <TabsList className="w-full sm:w-auto inline-flex p-1.5 bg-white border border-gray-100 rounded-2xl shadow-sm">
              <TabsTrigger value="about" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700">
                حول
              </TabsTrigger>
            </TabsList>

            <TabsContent value="about" className="mt-8">
              <Card className="border-0 shadow-sm rounded-2xl overflow-hidden bg-white/80 backdrop-blur-sm">
                <CardContent className="p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-8">المعلومات الشخصية</h2>
                  <div className="space-y-6 max-w-2xl">
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50">
                      <Mail className="w-6 h-6 text-green-600" />
                      <div>
                        <div className="text-sm font-medium text-gray-500 mb-1">البريد الإلكتروني</div>
                        <div className="text-lg font-bold text-gray-900">{user.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50">
                      <Phone className="w-6 h-6 text-blue-600" />
                      <div>
                        <div className="text-sm font-medium text-gray-500 mb-1">رقم الهاتف</div>
                        <div className="text-lg font-bold text-gray-900" dir="ltr">{user.phone || "-"}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-gray-50">
                      <MapPin className="w-6 h-6 text-purple-600" />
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
        onSave={(next) => void handleProfileSave(next)}
        onDetectLocation={detectLocationAddress}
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
            <img src={user.coverImage || ""} alt={user.name} className="h-full w-full object-cover" />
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
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
