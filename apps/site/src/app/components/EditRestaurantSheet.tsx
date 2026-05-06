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
import { Building2, Mail, Phone, MapPin, Clock } from "lucide-react";

interface EditRestaurantSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (restaurant: {
    name: string;
    email: string;
    phone: string;
    address: string;
    description: string;
    openingHours: string;
  }) => void;
  restaurant: {
    name: string;
    email: string;
    phone: string;
    address: string;
    description: string;
    openingHours: string;
  };
}

export function EditRestaurantSheet({
  open,
  onOpenChange,
  onSave,
  restaurant,
}: EditRestaurantSheetProps) {
  const [formData, setFormData] = useState({
    name: restaurant.name,
    email: restaurant.email,
    phone: restaurant.phone,
    address: restaurant.address,
    description: restaurant.description,
    openingHours: restaurant.openingHours,
  });

  useEffect(() => {
    setFormData({
      name: restaurant.name,
      email: restaurant.email,
      phone: restaurant.phone,
      address: restaurant.address,
      description: restaurant.description,
      openingHours: restaurant.openingHours,
    });
  }, [open, restaurant.address, restaurant.description, restaurant.email, restaurant.name, restaurant.openingHours, restaurant.phone]);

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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>تعديل معلومات المطعم</SheetTitle>
          <SheetDescription>قم بتحديث بيانات مطعمك</SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="space-y-2">
            <Label htmlFor="name">اسم المطعم</Label>
            <div className="relative">
              <Building2 className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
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
            <Label htmlFor="address">العنوان</Label>
            <div className="relative">
              <MapPin className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                id="address"
                name="address"
                type="text"
                value={formData.address}
                onChange={handleChange}
                className="pr-10"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="openingHours">ساعات العمل</Label>
            <div className="relative">
              <Clock className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                id="openingHours"
                name="openingHours"
                type="text"
                value={formData.openingHours}
                onChange={handleChange}
                className="pr-10"
                placeholder="10:00 ص - 12:00 م"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">وصف المطعم</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              placeholder="اكتب وصفاً مختصراً عن المطعم..."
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
