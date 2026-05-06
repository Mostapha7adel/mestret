import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { UtensilsCrossed, User } from "lucide-react";
import { saveStoredUser } from "../lib/auth";

export function Register() {
  const navigate = useNavigate();

  const handleUserSocialRegister = (provider: string) => {
    console.log(`User registration with ${provider}`);
    saveStoredUser({
      name: provider === "Google" ? "مستخدم جديد" : "زائر جديد",
      avatar: provider === "Google" ? "https://i.pravatar.cc/150?u=mstret-google-register" : "https://i.pravatar.cc/150?u=mstret-facebook-register",
      email: provider === "Google" ? "newuser@example.com" : "visitor@example.com",
      phone: "+963 955 111 222",
      location: "حلب، سوريا",
      joinDate: "أبريل 2026",
      bio: "منضم حديثًا لاكتشاف أفضل الأماكن والعروض القريبة",
    });
    navigate("/profile");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-4">
            <UtensilsCrossed className="w-10 h-10 text-green-500" />
            <h1 className="text-3xl font-bold text-gray-900">mstret</h1>
          </div>
          <p className="text-gray-600">أنشئ حسابك الجديد</p>
        </div>

        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>التسجيل كمستخدم</CardTitle>
            <CardDescription>سجل حسابك بسهولة عبر حسابات التواصل الاجتماعي</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button 
              onClick={() => handleUserSocialRegister('Google')}
              variant="outline" 
              className="w-full h-12 flex items-center gap-3 hover:bg-gray-50 text-gray-700 text-base"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              التسجيل باستخدام Google
            </Button>

            <Button 
              onClick={() => handleUserSocialRegister('Facebook')}
              variant="outline" 
              className="w-full h-12 flex items-center gap-3 bg-[#1877F2] text-white hover:bg-[#1877F2]/90 border-0 text-base"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              التسجيل باستخدام Facebook
            </Button>

            <div className="mt-6">
              <p className="text-center text-sm text-gray-600 mt-4">
                لديك حساب بالفعل؟{" "}
                <Link to="/login" className="text-green-500 hover:text-green-600 font-medium">
                  تسجيل الدخول
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
