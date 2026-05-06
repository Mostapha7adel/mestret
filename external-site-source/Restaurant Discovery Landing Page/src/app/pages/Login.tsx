import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { UtensilsCrossed, User, Mail, Lock } from "lucide-react";
import {
  clearStoredRestaurantAccount,
  clearStoredUser,
  getStoredRestaurantProfile,
  saveStoredRestaurantProfile,
  saveStoredRestaurantSession,
  saveStoredUser,
} from "../lib/auth";

export function Login() {
  const navigate = useNavigate();
  const [restaurantEmail, setRestaurantEmail] = useState("");
  const [restaurantPassword, setRestaurantPassword] = useState("");

  const handleUserSocialLogin = (provider: string) => {
    console.log(`User login with ${provider}`);
    clearStoredRestaurantAccount();
    saveStoredUser({
      name: provider === "Google" ? "أحمد محمد" : "سارة علي",
      avatar: provider === "Google" ? "https://i.pravatar.cc/150?u=mstret-google-user" : "https://i.pravatar.cc/150?u=mstret-facebook-user",
      email: provider === "Google" ? "ahmed@example.com" : "sara@example.com",
      phone: "+963 944 000 111",
      location: "دمشق، سوريا",
      joinDate: "أبريل 2026",
      bio: "أحب استكشاف المطاعم والكافيهات الجديدة عبر mstret",
    });
    navigate("/profile");
  };

  const handleRestaurantLogin = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Restaurant login:", restaurantEmail, restaurantPassword);
    clearStoredUser();
    const existingProfile = getStoredRestaurantProfile();
    saveStoredRestaurantProfile({
      ...existingProfile,
      email: restaurantEmail || existingProfile.email,
    });
    saveStoredRestaurantSession(restaurantEmail || existingProfile.email);
    navigate("/restaurant-profile");
  };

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
                <CardDescription>سجل دخولك بسهولة عبر حسابات التواصل الاجتماعي</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={() => handleUserSocialLogin('Google')}
                  variant="outline" 
                  className="w-full h-12 flex items-center gap-3 hover:bg-gray-50 text-gray-700 text-base"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  الاستمرار باستخدام Google
                </Button>

                <Button 
                  onClick={() => handleUserSocialLogin('Facebook')}
                  variant="outline" 
                  className="w-full h-12 flex items-center gap-3 bg-[#1877F2] text-white hover:bg-[#1877F2]/90 border-0 text-base"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  الاستمرار باستخدام Facebook
                </Button>

                <div className="mt-6 text-center">
                  <p className="text-sm text-gray-600">
                    ليس لديك حساب؟{" "}
                    <Link to="/register" className="text-green-500 hover:text-green-600 font-bold">
                      سجل الآن
                    </Link>
                  </p>
                </div>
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
