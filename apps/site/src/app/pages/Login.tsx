import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { UtensilsCrossed, User, Mail, Lock } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import {
  AUTH_EVENT_NAME,
  clearStoredRestaurantAccount,
  clearStoredUser,
  getStoredRestaurantProfile,
  getStoredUser,
  hasStoredRestaurantSession,
  saveStoredRestaurantProfile,
  saveStoredRestaurantSession,
  saveStoredUser,
} from "../lib/auth";
import { publicAuthApi } from "../lib/public-api";
import { clearPublicSession, getPublicAccessToken, setPublicSession } from "../lib/public-session";

export function Login() {
  const navigate = useNavigate();
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [restaurantEmail, setRestaurantEmail] = useState("");
  const [restaurantPassword, setRestaurantPassword] = useState("");
  const [userError, setUserError] = useState("");
  const [restaurantError, setRestaurantError] = useState("");
  const [isUserSubmitting, setIsUserSubmitting] = useState(false);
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

  async function handleUserLogin(e: React.FormEvent) {
    e.preventDefault();
    setUserError("");
    setIsUserSubmitting(true);

    try {
      const session = await publicAuthApi.login({
        email: userEmail,
        password: userPassword,
      });

      clearStoredRestaurantAccount();
      setPublicSession(session);
      saveStoredUser({
        name: session.user.fullName,
        avatar: session.user.avatarUrl || "",
        coverImage: session.user.coverImageUrl || "",
        email: session.user.email,
        phone: session.user.phone || "",
        location: session.user.location || "غير محدد",
        joinDate: new Date(session.user.createdAt || Date.now()).toLocaleDateString("ar-SA", {
          month: "long",
          year: "numeric",
        }),
        bio: session.user.bio || "أهلاً بك في منصة اكتشاف المطاعم والكافيهات",
      });

      navigate("/profile");
    } catch {
      setUserError("بيانات الدخول غير صحيحة أو الحساب غير مفعل.");
    } finally {
      setIsUserSubmitting(false);
    }
  }

  function handleRestaurantLogin(e: React.FormEvent) {
    e.preventDefault();
    setRestaurantError("");

    if (!restaurantEmail || !restaurantPassword) {
      setRestaurantError("من فضلك أدخل البريد وكلمة المرور.");
      return;
    }

    clearStoredUser();
    clearPublicSession();
    const existingProfile = getStoredRestaurantProfile();
    saveStoredRestaurantProfile({
      ...existingProfile,
      email: restaurantEmail || existingProfile.email,
    });
    saveStoredRestaurantSession(restaurantEmail || existingProfile.email);
    navigate("/restaurant-profile");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <UtensilsCrossed className="w-10 h-10 text-green-500" />
            <h1 className="text-3xl font-bold text-gray-900">mstret</h1>
          </div>
          <p className="text-gray-600">مرحباً بك مرة أخرى</p>
        </div>

        <Tabs defaultValue="user" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="user" className="flex items-center gap-2 data-[state=active]:bg-green-500 data-[state=active]:text-white">
              <User className="w-4 h-4" />
              مستخدم
            </TabsTrigger>
            <TabsTrigger value="restaurant" className="flex items-center gap-2 data-[state=active]:bg-green-500 data-[state=active]:text-white">
              <UtensilsCrossed className="w-4 h-4" />
              مطعم
            </TabsTrigger>
          </TabsList>

          <TabsContent value="user">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>تسجيل الدخول كمستخدم</CardTitle>
                <CardDescription>ادخل بريدك وكلمة المرور للوصول لحسابك</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUserLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="user-email">البريد الإلكتروني</Label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                      <Input
                        id="user-email"
                        type="email"
                        placeholder="name@example.com"
                        value={userEmail}
                        onChange={(e) => setUserEmail(e.target.value)}
                        className="pr-10 focus-visible:ring-green-500"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="user-password">كلمة المرور</Label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                      <Input
                        id="user-password"
                        type="password"
                        placeholder="••••••••"
                        value={userPassword}
                        onChange={(e) => setUserPassword(e.target.value)}
                        className="pr-10 focus-visible:ring-green-500"
                        required
                      />
                    </div>
                  </div>

                  {userError ? <p className="text-sm text-red-600">{userError}</p> : null}

                  <Button type="submit" className="w-full bg-green-500 hover:bg-green-600 text-base h-12 mt-2" disabled={isUserSubmitting}>
                    {isUserSubmitting ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
                  </Button>

                  {!hasActiveAccount ? (
                    <div className="text-center">
                      <p className="text-sm text-gray-600">
                        ليس لديك حساب؟{" "}
                        <Link to="/register" className="text-green-500 hover:text-green-600 font-bold">
                          سجل الآن
                        </Link>
                      </p>
                    </div>
                  ) : null}
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="restaurant">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>تسجيل الدخول كمطعم</CardTitle>
                <CardDescription>ادخل بيانات مطعمك لإدارة حسابك</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRestaurantLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="restaurant-email">البريد الإلكتروني المخصص</Label>
                    <div className="relative">
                      <Mail className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                      <Input
                        id="restaurant-email"
                        type="email"
                        placeholder="restaurant@mstret.com"
                        value={restaurantEmail}
                        onChange={(e) => setRestaurantEmail(e.target.value)}
                        className="pr-10 focus-visible:ring-green-500"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="restaurant-password">كلمة المرور</Label>
                    <div className="relative">
                      <Lock className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                      <Input
                        id="restaurant-password"
                        type="password"
                        placeholder="••••••••"
                        value={restaurantPassword}
                        onChange={(e) => setRestaurantPassword(e.target.value)}
                        className="pr-10 focus-visible:ring-green-500"
                        required
                      />
                    </div>
                  </div>
                  {restaurantError ? <p className="text-sm text-red-600">{restaurantError}</p> : null}
                  <Button type="submit" className="w-full bg-green-500 hover:bg-green-600 text-base h-12 mt-6">
                    تسجيل الدخول
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
