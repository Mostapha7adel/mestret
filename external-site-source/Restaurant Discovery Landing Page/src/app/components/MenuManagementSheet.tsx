import { useState, useEffect } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Switch } from "./ui/switch";
import { UtensilsCrossed, DollarSign, FileText } from "lucide-react";
import { readFileAsDataUrl } from "../lib/auth";

interface MenuManagementSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete?: (id: number) => void;
  onSave: (menuItem: {
    id?: number;
    name: string;
    category: string;
    price: number;
    description: string;
    image: string;
    available: boolean;
  }) => void;
  menuItem?: {
    id: number;
    name: string;
    category: string;
    price: number;
    description: string;
    image: string;
    available: boolean;
  } | null;
}

export function MenuManagementSheet({
  open,
  onOpenChange,
  onDelete,
  onSave,
  menuItem,
}: MenuManagementSheetProps) {
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    price: "",
    description: "",
    available: true,
  });
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (menuItem) {
      setFormData({
        name: menuItem.name,
        category: menuItem.category,
        price: menuItem.price.toString(),
        description: menuItem.description,
        available: menuItem.available,
      });
      setImagePreview(menuItem.image);
    } else {
      setFormData({
        name: "",
        category: "",
        price: "",
        description: "",
        available: true,
      });
      setImagePreview("");
    }
  }, [menuItem, open]);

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
    onSave({
      id: menuItem?.id,
      name: formData.name,
      category: formData.category,
      price: Number(formData.price),
      description: formData.description,
      image:
        imagePreview ||
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800",
      available: formData.available,
    });
    onOpenChange(false);
  };

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const dataUrl = await readFileAsDataUrl(file);
    setImagePreview(dataUrl);
    e.target.value = "";
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>
            {menuItem ? "تعديل الصنف" : "إضافة صنف جديد"}
          </SheetTitle>
          <SheetDescription>
            {menuItem
              ? "قم بتحديث معلومات الصنف"
              : "أضف صنفاً جديداً إلى قائمة الطعام"}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="space-y-2">
            <Label htmlFor="name">اسم الصنف</Label>
            <div className="relative">
              <UtensilsCrossed className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="pr-10"
                placeholder="مثال: شاورما لحم"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">التصنيف</Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({ ...formData, category: value })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="اختر التصنيف" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="وجبات رئيسية">وجبات رئيسية</SelectItem>
                <SelectItem value="مقبلات">مقبلات</SelectItem>
                <SelectItem value="سلطات">سلطات</SelectItem>
                <SelectItem value="حلويات">حلويات</SelectItem>
                <SelectItem value="مشروبات">مشروبات</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">السعر (ل.س)</Label>
            <div className="relative">
              <DollarSign className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Input
                id="price"
                name="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                className="pr-10"
                placeholder="25.00"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">الوصف</Label>
            <div className="relative">
              <FileText className="absolute right-3 top-3 w-5 h-5 text-gray-400" />
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="pr-10 pt-3"
                rows={4}
                placeholder="اكتب وصفاً للصنف ومكوناته..."
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="space-y-1">
              <Label htmlFor="available">متوفر حالياً</Label>
              <p className="text-sm text-gray-500">
                هل هذا الصنف متوفر للطلب؟
              </p>
            </div>
            <Switch
              id="available"
              checked={formData.available}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, available: checked })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="image">صورة الصنف</Label>
            <Input id="image" type="file" accept="image/*" onChange={handleImageChange} />
            {imagePreview ? (
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
                <img
                  src={imagePreview}
                  alt={formData.name || "معاينة صورة الصنف"}
                  className="h-40 w-full object-cover"
                />
              </div>
            ) : null}
            <p className="text-xs text-gray-500">
              اختر صورة واضحة وجذابة للصنف (اختياري)
            </p>
          </div>

          <div className="flex gap-3">
            <Button type="submit" className="flex-1 bg-green-500 hover:bg-green-600">
              {menuItem ? "حفظ التغييرات" : "إضافة الصنف"}
            </Button>
            {menuItem && onDelete ? (
              <Button
                type="button"
                variant="outline"
                className="border-red-200 text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                onClick={() => {
                  onDelete(menuItem.id);
                  onOpenChange(false);
                }}
              >
                حذف
              </Button>
            ) : null}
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
