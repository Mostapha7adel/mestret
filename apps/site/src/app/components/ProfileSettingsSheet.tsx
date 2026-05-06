import { useEffect, useState } from "react";
import { Bell, Globe, Lock, LogOut, MapPinned, ShieldCheck } from "lucide-react";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import type { AppUserSettings } from "../lib/auth";

interface ProfileSettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: AppUserSettings;
  onSave: (settings: AppUserSettings) => void;
  onLogout: () => void;
}

export function ProfileSettingsSheet({
  open,
  onOpenChange,
  settings,
  onSave,
  onLogout,
}: ProfileSettingsSheetProps) {
  const [formData, setFormData] = useState<AppUserSettings>(settings);

  useEffect(() => {
    setFormData(settings);
  }, [open, settings]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b border-gray-100 pb-4 text-right">
          <SheetTitle className="text-2xl">إعدادات الحساب</SheetTitle>
          <SheetDescription className="text-base">
            تحكم في الخصوصية، اللغة، والتنبيهات وطريقة ظهور اقتراحات الأماكن.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 px-4 pb-6">
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3 text-right">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">التفضيلات العامة</h3>
                <p className="text-sm text-gray-500">اختر لغة الواجهة ونطاق الاقتراحات القريبة.</p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2 text-right">
                <Label>لغة التطبيق</Label>
                <Select
                  dir="rtl"
                  value={formData.language}
                  onValueChange={(value: "ar" | "en") => setFormData((current) => ({ ...current, language: value }))}
                >
                  <SelectTrigger className="h-11 rounded-2xl border-gray-200 bg-white text-right">
                    <SelectValue placeholder="اختر اللغة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ar">العربية</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3 rounded-2xl bg-gray-50 p-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-green-700">
                    {formData.recommendationRadiusKm} كم
                  </span>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">نطاق الاقتراحات القريبة</p>
                    <p className="text-sm text-gray-500">يؤثر على عرض الأماكن المقترحة حولك.</p>
                  </div>
                </div>
                <Slider
                  dir="rtl"
                  min={2}
                  max={25}
                  step={1}
                  value={[formData.recommendationRadiusKm]}
                  onValueChange={(value) =>
                    setFormData((current) => ({ ...current, recommendationRadiusKm: value[0] ?? current.recommendationRadiusKm }))
                  }
                />
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3 text-right">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">التنبيهات والاقتراحات</h3>
                <p className="text-sm text-gray-500">حدد كيف يصلك محتوى العروض والأماكن المناسبة لك.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl bg-gray-50 p-4">
                <Switch
                  checked={formData.offersNotifications}
                  onCheckedChange={(checked) => setFormData((current) => ({ ...current, offersNotifications: checked }))}
                />
                <div className="text-right">
                  <p className="font-bold text-gray-900">تنبيهات العروض</p>
                  <p className="text-sm text-gray-500">استقبال إشعارات بالعروض القريبة والموسمية.</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-gray-50 p-4">
                <Switch
                  checked={formData.nearbySuggestions}
                  onCheckedChange={(checked) => setFormData((current) => ({ ...current, nearbySuggestions: checked }))}
                />
                <div className="text-right">
                  <p className="font-bold text-gray-900">اقتراحات حسب الموقع</p>
                  <p className="text-sm text-gray-500">عرض أماكن أقرب لك على الخريطة وقوائم التوصية.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3 text-right">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">الخصوصية والجلسة</h3>
                <p className="text-sm text-gray-500">تحكم في ظهور ملفك الشخصي وإدارة الجلسة الحالية.</p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="space-y-2 text-right">
                <Label>ظهور الملف الشخصي</Label>
                <Select
                  dir="rtl"
                  value={formData.profileVisibility}
                  onValueChange={(value: "public" | "private") =>
                    setFormData((current) => ({ ...current, profileVisibility: value }))
                  }
                >
                  <SelectTrigger className="h-11 rounded-2xl border-gray-200 bg-white text-right">
                    <SelectValue placeholder="اختر مستوى الظهور" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">عام</SelectItem>
                    <SelectItem value="private">خاص</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-2xl bg-gray-50 p-4">
                <div className="mb-4 flex items-center gap-3 text-right">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-gray-600 shadow-sm">
                    <MapPinned className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900">الجلسة الحالية</p>
                    <p className="text-sm text-gray-500">يمكنك الخروج من الحساب على هذا الجهاز.</p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={onLogout}
                  className="w-full justify-center rounded-2xl border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                >
                  <LogOut className="ml-2 h-4 w-4" />
                  تسجيل الخروج
                </Button>
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button
              type="button"
              onClick={() => {
                onSave(formData);
                onOpenChange(false);
              }}
              className="flex-1 rounded-2xl bg-green-500 hover:bg-green-600"
            >
              حفظ الإعدادات
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-2xl border-gray-200"
            >
              إلغاء
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
