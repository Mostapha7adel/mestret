import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { UtensilsCrossed, Mail, Lock, User, Phone } from "lucide-react";
import { saveStoredUser } from "../lib/auth";
import { publicAuthApi } from "../lib/public-api";
import { setPublicSession } from "../lib/public-session";

export function Register() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const session = await publicAuthApi.register({
        fullName,
        email,
        password,
        phone: phone || undefined,
      });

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
        bio: session.user.bio || "مستخدم جديد في منصة mstret",
      });

      navigate("/profile");
    } catch {
      setErrorMessage("تعذر إنشاء الحساب. قد يكون البريد مستخدم من قبل.");
    } finally {
      setIsSubmitting(false);
    }
  }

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
            <CardDescription>املأ البيانات التالية لإنشاء حساب حقيقي على المنصة</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="register-name">الاسم الكامل</Label>
                <div className="relative">
                  <User className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="register-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pr-10 focus-visible:ring-green-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-email">البريد الإلكتروني</Label>
                <div className="relative">
                  <Mail className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="register-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pr-10 focus-visible:ring-green-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-phone">رقم الهاتف (اختياري)</Label>
                <div className="relative">
                  <Phone className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="register-phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pr-10 focus-visible:ring-green-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-password">كلمة المرور</Label>
                <div className="relative">
                  <Lock className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
                  <Input
                    id="register-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10 focus-visible:ring-green-500"
                    minLength={8}
                    required
                  />
                </div>
              </div>

              {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}

              <Button type="submit" className="w-full h-12 bg-green-500 hover:bg-green-600 text-base" disabled={isSubmitting}>
                {isSubmitting ? "جاري إنشاء الحساب..." : "إنشاء الحساب"}
              </Button>
            </form>

            <p className="text-center text-sm text-gray-600 mt-4">
              لديك حساب بالفعل؟{" "}
              <Link to="/login" className="text-green-500 hover:text-green-600 font-medium">
                تسجيل الدخول
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

