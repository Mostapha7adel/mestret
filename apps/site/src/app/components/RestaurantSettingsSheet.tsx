import { Bell, Eye, LogOut, MapPinned, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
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
import type { RestaurantAccountSettings } from "../lib/auth";

interface RestaurantSettingsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: RestaurantAccountSettings;
  onSave: (settings: RestaurantAccountSettings) => void;
  onLogout: () => void;
}

export function RestaurantSettingsSheet({
  open,
  onOpenChange,
  settings,
  onSave,
  onLogout,
}: RestaurantSettingsSheetProps) {
  const [formData, setFormData] = useState(settings);

  useEffect(() => {
    setFormData(settings);
  }, [open, settings]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader className="border-b border-gray-100 pb-4 text-right">
          <SheetTitle className="text-2xl">إعدادات المطعم</SheetTitle>
          <SheetDescription className="text-base">
            تحكم في ظهور صفحة المطعم، تنبيهات الطلبات، ونطاق الخدمة المعلن للزوار.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6 px-4 pb-6">
          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3 text-right">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                <Eye className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">ظهور صفحة المطعم</h3>
                <p className="text-sm text-gray-500">حدد إن كانت الصفحة العامة مرئية حاليًا للزوار.</p>
              </div>
            </div>

            <div className="space-y-2 text-right">
              <Label>وضع الصفحة العامة</Label>
              <Select
                dir="rtl"
                value={formData.profileVisibility}
                onValueChange={(value: "visible" | "hidden") =>
                  setFormData((current) => ({ ...current, profileVisibility: value }))
                }
              >
                <SelectTrigger className="h-11 rounded-2xl border-gray-200 bg-white text-right">
                  <SelectValue placeholder="اختر الوضع" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="visible">مرئية للزوار</SelectItem>
                  <SelectItem value="hidden">مخفية مؤقتًا</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3 text-right">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">التشغيل والتنبيهات</h3>
                <p className="text-sm text-gray-500">أدر ما يصلك من تنبيهات وطلبات على الصفحة الحالية.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl bg-gray-50 p-4">
                <Switch
                  checked={formData.instantOrderAlerts}
                  onCheckedChange={(checked) => setFormData((current) => ({ ...current, instantOrderAlerts: checked }))}
                />
                <div className="text-right">
                  <p className="font-bold text-gray-900">تنبيهات الطلبات الفورية</p>
                  <p className="text-sm text-gray-500">استقبال إشعار مباشر عند وجود طلب أو تفاعل جديد.</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-gray-50 p-4">
                <Switch
                  checked={formData.bookingRequests}
                  onCheckedChange={(checked) => setFormData((current) => ({ ...current, bookingRequests: checked }))}
                />
                <div className="text-right">
                  <p className="font-bold text-gray-900">طلبات الحجز</p>
                  <p className="text-sm text-gray-500">السماح بطلبات الحجز المسبق من الزوار.</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-gray-50 p-4">
                <Switch
                  checked={formData.autoAcceptMenuEdits}
                  onCheckedChange={(checked) => setFormData((current) => ({ ...current, autoAcceptMenuEdits: checked }))}
                />
                <div className="text-right">
                  <p className="font-bold text-gray-900">تفعيل تغييرات القائمة مباشرة</p>
                  <p className="text-sm text-gray-500">نشر تعديل المنيو فور الحفظ بدون مراجعة إضافية.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3 text-right">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
                <MapPinned className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">نطاق الخدمة</h3>
                <p className="text-sm text-gray-500">المسافة التقريبية التي يظهر ضمنها المطعم كاقتراح قريب.</p>
              </div>
            </div>

            <div className="rounded-2xl bg-gray-50 p-4">
              <div className="mb-4 flex items-center justify-between gap-4">
                <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-green-700">
                  {formData.serviceRadiusKm} كم
                </span>
                <div className="text-right">
                  <p className="font-bold text-gray-900">نطاق الظهور الجغرافي</p>
                  <p className="text-sm text-gray-500">يزداد معه ظهور المطعم في الاقتراحات القريبة.</p>
                </div>
              </div>
              <Slider
                dir="rtl"
                min={2}
                max={25}
                step={1}
                value={[formData.serviceRadiusKm]}
                onValueChange={(value) =>
                  setFormData((current) => ({ ...current, serviceRadiusKm: value[0] ?? current.serviceRadiusKm }))
                }
              />
            </div>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center gap-3 text-right">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
                <SlidersHorizontal className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">الجلسة الحالية</h3>
                <p className="text-sm text-gray-500">يمكنك الخروج من حساب المطعم على هذا الجهاز.</p>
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
