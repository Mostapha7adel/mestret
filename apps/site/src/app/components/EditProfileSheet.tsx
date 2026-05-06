import { useEffect, useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./ui/sheet";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { User, Mail, Phone, MapPin, LocateFixed, Loader2 } from "lucide-react";

interface EditProfileSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (user: {
    name: string;
    email: string;
    phone: string;
    location: string;
    bio: string;
  }) => void;
  user: {
    name: string;
    email: string;
    phone: string;
    location: string;
    bio: string;
  };
  onDetectLocation?: () => Promise<string>;
}

export function EditProfileSheet({
  open,
  onOpenChange,
  onSave,
  user,
  onDetectLocation,
}: EditProfileSheetProps) {
  const [formData, setFormData] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone,
    location: user.location,
    bio: user.bio,
  });
  const [detectingLocation, setDetectingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");

  useEffect(() => {
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      location: user.location,
      bio: user.bio,
    });
  }, [open, user.bio, user.email, user.location, user.name, user.phone]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onOpenChange(false);
  };

  const handleDetectLocation = async () => {
    if (!onDetectLocation) return;
    setLocationError("");
    setDetectingLocation(true);
    try {
      const detectedAddress = await onDetectLocation();
      setFormData((prev) => ({
        ...prev,
        location: detectedAddress,
      }));
    } catch {
      setLocationError("تعذر تحديد الموقع تلقائيًا. تأكد من تفعيل إذن الموقع.");
    } finally {
      setDetectingLocation(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>تعديل الملف الشخصي</SheetTitle>
          <SheetDescription>قم بتحديث معلوماتك الشخصية</SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="space-y-2">
            <Label htmlFor="name">الاسم الكامل</Label>
            <div className="relative">
              <User className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="pr-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">البريد الإلكتروني</Label>
            <div className="relative">
              <Mail className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="pr-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">رقم الهاتف</Label>
            <div className="relative">
              <Phone className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className="pr-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">الموقع</Label>
            <div className="relative">
              <MapPin className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                id="location"
                name="location"
                type="text"
                value={formData.location}
                onChange={handleChange}
                className="pr-10 pl-32"
                required
              />
              <Button
                type="button"
                variant="outline"
                className="absolute left-1 top-1 h-8 px-2 text-xs"
                onClick={() => void handleDetectLocation()}
                disabled={detectingLocation || !onDetectLocation}
              >
                {detectingLocation ? (
                  <>
                    <Loader2 className="ml-1 h-3.5 w-3.5 animate-spin" />
                    جاري...
                  </>
                ) : (
                  <>
                    <LocateFixed className="ml-1 h-3.5 w-3.5" />
                    تحديد تلقائي
                  </>
                )}
              </Button>
            </div>
            {locationError ? (
              <p className="text-xs text-red-600">{locationError}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">نبذة عنك</Label>
            <Textarea
              id="bio"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={4}
              placeholder="اكتب نبذة مختصرة عنك..."
            />
          </div>

          <div className="flex gap-3">
            <Button
              type="submit"
              className="flex-1 bg-green-500 hover:bg-green-600"
            >
              حفظ التغييرات
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              إلغاء
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
