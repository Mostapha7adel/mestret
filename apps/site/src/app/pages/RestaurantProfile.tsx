import { useRef, useState } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Badge } from "../components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../components/ui/chart";
import {
  MapPin,
  Mail,
  Phone,
  Clock,
  Star,
  TrendingUp,
  Users,
  Search,
  Eye,
  Edit,
  Camera,
  Plus,
  Trash2,
  Settings,
} from "lucide-react";
import { EditRestaurantSheet } from "../components/EditRestaurantSheet";
import { MenuManagementSheet } from "../components/MenuManagementSheet";
import { RestaurantSettingsSheet } from "../components/RestaurantSettingsSheet";
import {
  clearStoredRestaurantAccount,
  getStoredRestaurantMenu,
  getStoredRestaurantProfile,
  getStoredRestaurantSettings,
  saveStoredRestaurantMenu,
  saveStoredRestaurantProfile,
  saveStoredRestaurantSettings,
  readFileAsDataUrl,
  type RestaurantMenuItem,
} from "../lib/auth";
import { useNavigate } from "react-router";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";

export function RestaurantProfile() {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedMenuItem, setSelectedMenuItem] = useState<any>(null);
  const navigate = useNavigate();
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const [restaurant, setRestaurant] = useState(() => getStoredRestaurantProfile());
  const [restaurantSettings, setRestaurantSettings] = useState(() => getStoredRestaurantSettings());
  const [menuItems, setMenuItems] = useState<RestaurantMenuItem[]>(() => getStoredRestaurantMenu());

  const stats = {
    visits: 1245,
    suggestions: 89,
    searches: 567,
    monthlyGrowth: 12,
  };
  const performanceData = [
    { label: "الأسبوع 1", visits: 160, searches: 74 },
    { label: "الأسبوع 2", visits: 185, searches: 82 },
    { label: "الأسبوع 3", visits: 210, searches: 95 },
    { label: "الأسبوع 4", visits: 248, searches: 114 },
    { label: "الأسبوع 5", visits: 205, searches: 97 },
    { label: "الأسبوع 6", visits: 237, searches: 105 },
  ];
  const chartConfig = {
    visits: { label: "الزيارات", color: "#16a34a" },
    searches: { label: "عمليات البحث", color: "#0f766e" },
  } as const;

  const handleEditMenuItem = (item: any) => {
    setSelectedMenuItem(item);
    setIsMenuOpen(true);
  };

  const handleAddMenuItem = () => {
    setSelectedMenuItem(null);
    setIsMenuOpen(true);
  };

  function handleRestaurantSave(nextRestaurant: Pick<typeof restaurant, "name" | "email" | "phone" | "address" | "description" | "openingHours">) {
    const mergedRestaurant = {
      ...restaurant,
      ...nextRestaurant,
    };
    saveStoredRestaurantProfile(mergedRestaurant);
    setRestaurant(mergedRestaurant);
  }

  function handleRestaurantSettingsSave(nextSettings: typeof restaurantSettings) {
    saveStoredRestaurantSettings(nextSettings);
    setRestaurantSettings(nextSettings);
  }

  function handleMenuSave(nextMenuItem: {
    id?: number;
    name: string;
    category: string;
    price: number;
    description: string;
    image: string;
    available: boolean;
  }) {
    const image =
      nextMenuItem.image ||
      selectedMenuItem?.image ||
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800";

    const nextMenu = nextMenuItem.id
      ? menuItems.map((item) =>
          item.id === nextMenuItem.id
            ? { ...item, ...nextMenuItem, image }
            : item,
        )
      : [
          {
            id: Date.now(),
            ...nextMenuItem,
            image,
          },
          ...menuItems,
        ];

    saveStoredRestaurantMenu(nextMenu);
    setMenuItems(nextMenu);
  }

  function handleDeleteMenuItem(id: number) {
    const nextMenu = menuItems.filter((item) => item.id !== id);
    saveStoredRestaurantMenu(nextMenu);
    setMenuItems(nextMenu);
  }

  function handleRestaurantLogout() {
    clearStoredRestaurantAccount();
    navigate("/");
  }

  async function handleRestaurantImageChange(
    field: "logo" | "coverImage",
    e: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;

    const dataUrl = await readFileAsDataUrl(file);
    const mergedRestaurant = {
      ...restaurant,
      [field]: dataUrl,
    };

    saveStoredRestaurantProfile(mergedRestaurant);
    setRestaurant(mergedRestaurant);
    e.target.value = "";
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="relative">
        <div className="h-80 bg-gradient-to-r from-green-400 to-emerald-500 relative overflow-hidden">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff20_1px,transparent_1px),linear-gradient(to_bottom,#ffffff20_1px,transparent_1px)] bg-[size:2rem_2rem]"></div>
          <img
            src={restaurant.coverImage || ""}
            alt="Cover"
            className="w-full h-full object-cover relative z-10"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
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
            onChange={(e) => void handleRestaurantImageChange("coverImage", e)}
          />
        </div>

        <div className="max-w-6xl mx-auto px-4">
          <div className="relative -mt-20 mb-8 z-30">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-6">
              <div className="relative group">
                <Avatar className="w-40 h-40 border-4 border-white shadow-xl rounded-2xl bg-white">
                  <AvatarImage src={restaurant.logo} alt={restaurant.name} />
                  <AvatarFallback className="text-4xl bg-gradient-to-br from-green-400 to-emerald-500 text-white font-bold rounded-xl">
                    {restaurant.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <Button
                  size="icon"
                  className="absolute bottom-2 left-2 rounded-full bg-white text-gray-700 hover:bg-gray-100 hover:text-green-600 w-10 h-10 shadow-md border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => logoInputRef.current?.click()}
                >
                  <Camera className="w-5 h-5" />
                </Button>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleRestaurantImageChange("logo", e)}
                />
              </div>

              <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8 w-full">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-4 mb-2">
                      <h1 className="text-3xl font-bold text-gray-900">
                        {restaurant.name}
                      </h1>
                      <Badge className="bg-green-500 hover:bg-green-600 px-3 py-1 text-sm font-medium">مفتوح الآن</Badge>
                    </div>
                    <p className="text-gray-600 text-lg mb-4 max-w-2xl">{restaurant.description}</p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
                        <MapPin className="w-4 h-4 text-green-500" />
                        {restaurant.address}
                      </div>
                      <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
                        <Clock className="w-4 h-4 text-green-500" />
                        {restaurant.openingHours}
                      </div>
                      <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-full">
                        <Star className="w-4 h-4 fill-green-500 text-green-500" />
                        <span className="font-bold text-gray-900">{restaurant.rating}</span>
                        <span>({restaurant.totalReviews} تقييم)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 min-w-fit">
                    <Button
                      onClick={() => setIsEditOpen(true)}
                      className="bg-green-500 hover:bg-green-600 text-white h-11 px-6 shadow-sm shadow-green-500/20"
                    >
                      <Edit className="w-4 h-4 ml-2" />
                      تعديل المعلومات
                    </Button>
                    <Button
                      variant="outline"
                      className="h-11 px-6 border-gray-200 text-gray-700 hover:bg-gray-50"
                      onClick={() => navigate(`/restaurant/${restaurant.id}`)}
                    >
                      <Eye className="w-4 h-4 ml-2" />
                      رؤية كزائر
                    </Button>
                    <Button
                      variant="outline"
                      className="h-11 px-4 border-gray-200 text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsSettingsOpen(true)}
                    >
                      <Settings className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Tabs defaultValue="dashboard" className="mb-12">
            <TabsList className="w-full sm:w-auto inline-flex p-1.5 bg-white border border-gray-100 rounded-2xl shadow-sm">
              <TabsTrigger value="dashboard" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-medium transition-all">لوحة التحكم</TabsTrigger>
              <TabsTrigger value="menu" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-medium transition-all">القائمة</TabsTrigger>
              <TabsTrigger value="reviews" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-medium transition-all">التقييمات</TabsTrigger>
              <TabsTrigger value="about" className="flex-1 sm:px-8 py-2.5 rounded-xl data-[state=active]:bg-green-50 data-[state=active]:text-green-700 data-[state=active]:shadow-none font-medium transition-all">حول المطعم</TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard" className="space-y-6 mt-8">
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="border-0 shadow-sm rounded-2xl hover:shadow-md transition-shadow group bg-white">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">
                      إجمالي الزيارات
                    </CardTitle>
                    <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                      <Eye className="w-5 h-5 text-blue-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">{stats.visits}</div>
                    <p className="text-sm font-medium mt-2 flex items-center gap-1.5">
                      <span className="text-green-600 bg-green-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        +{stats.monthlyGrowth}%
                      </span>
                      <span className="text-gray-400">عن الشهر الماضي</span>
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm rounded-2xl hover:shadow-md transition-shadow group bg-white">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">
                      الاقتراحات
                    </CardTitle>
                    <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center">
                      <Users className="w-5 h-5 text-purple-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">
                      {stats.suggestions}
                    </div>
                    <p className="text-sm font-medium text-gray-400 mt-2 bg-gray-50 px-3 py-1 rounded-lg inline-block">
                      مرات الظهور كاقتراح
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm rounded-2xl hover:shadow-md transition-shadow group bg-white">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">
                      عمليات البحث
                    </CardTitle>
                    <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
                      <Search className="w-5 h-5 text-orange-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900">{stats.searches}</div>
                    <p className="text-sm font-medium text-gray-400 mt-2 bg-gray-50 px-3 py-1 rounded-lg inline-block">
                      مرات البحث المباشر
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-sm rounded-2xl hover:shadow-md transition-shadow group bg-white">
                  <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                    <CardTitle className="text-sm font-medium text-gray-500 group-hover:text-gray-700 transition-colors">
                      التقييم العام
                    </CardTitle>
                    <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center">
                      <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-gray-900 flex items-baseline gap-1">
                      {restaurant.rating}
                      <span className="text-lg text-gray-400 font-medium">/5</span>
                    </div>
                    <p className="text-sm font-medium text-gray-400 mt-2 bg-gray-50 px-3 py-1 rounded-lg inline-block">
                      بناءً على {restaurant.totalReviews} تقييم
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-0 shadow-sm rounded-2xl bg-white overflow-hidden">
                <CardHeader className="border-b border-gray-50 bg-gray-50/50 p-6">
                  <CardTitle className="text-xl font-bold text-gray-900">نظرة عامة على الأداء</CardTitle>
                  <CardDescription className="text-base text-gray-500 font-medium">إحصائيات وتفاعل العملاء خلال آخر 30 يوماً</CardDescription>
                </CardHeader>
                <CardContent className="p-8 space-y-6">
                  <ChartContainer config={chartConfig} className="h-72 w-full">
                    <AreaChart data={performanceData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="fillVisits" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--color-visits)" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="var(--color-visits)" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="fillSearches" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--color-searches)" stopOpacity={0.26} />
                          <stop offset="95%" stopColor="var(--color-searches)" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" />
                      <XAxis dataKey="label" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} width={36} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Area
                        type="monotone"
                        dataKey="visits"
                        stroke="var(--color-visits)"
                        fill="url(#fillVisits)"
                        strokeWidth={3}
                      />
                      <Area
                        type="monotone"
                        dataKey="searches"
                        stroke="var(--color-searches)"
                        fill="url(#fillSearches)"
                        strokeWidth={2.5}
                      />
                    </AreaChart>
                  </ChartContainer>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="rounded-2xl border border-green-100 bg-green-50 p-4">
                      <div className="text-sm font-medium text-green-700">أقوى أسبوع</div>
                      <div className="mt-2 text-2xl font-bold text-gray-900">الأسبوع 4</div>
                      <div className="mt-1 text-sm text-gray-500">248 زيارة و114 عملية بحث</div>
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                      <div className="text-sm font-medium text-gray-600">مدى الخدمة الحالي</div>
                      <div className="mt-2 text-2xl font-bold text-gray-900">
                        {restaurantSettings.serviceRadiusKm} كم
                      </div>
                      <div className="mt-1 text-sm text-gray-500">مستخدم في الاقتراحات القريبة</div>
                    </div>
                    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-4">
                      <div className="text-sm font-medium text-gray-600">الأصناف المتاحة</div>
                      <div className="mt-2 text-2xl font-bold text-gray-900">
                        {menuItems.filter((item) => item.available).length}
                      </div>
                      <div className="mt-1 text-sm text-gray-500">من أصل {menuItems.length} أصناف</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="menu" className="space-y-6 mt-8">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-1">إدارة قائمة الطعام</h2>
                  <p className="text-gray-500 font-medium">أضف، عدل، أو احذف أصناف القائمة بسهولة</p>
                </div>
                <Button
                  onClick={handleAddMenuItem}
                  className="bg-green-500 hover:bg-green-600 text-white h-11 px-6 shadow-sm shadow-green-500/20 w-full sm:w-auto"
                >
                  <Plus className="w-5 h-5 ml-2" />
                  إضافة صنف جديد
                </Button>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {menuItems.map((item) => (
                  <Card key={item.id} className="overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-300 rounded-2xl group bg-white cursor-pointer" onClick={() => handleEditMenuItem(item)}>
                    <div className="h-56 bg-gradient-to-br from-gray-100 to-gray-50 relative overflow-hidden">
                      <img
                        src={item.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800"}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      
                      {!item.available && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20">
                          <Badge variant="destructive" className="bg-red-500 text-white px-4 py-2 text-sm font-bold shadow-lg">غير متوفر حالياً</Badge>
                        </div>
                      )}
                      
                      <div className="absolute top-4 left-4 z-20 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-sm font-bold text-gray-900 flex items-center gap-1">
                        <span className="text-green-600">{item.price}</span>
                        <span className="text-xs text-gray-500">ل.س</span>
                      </div>
                      
                      <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                         <Button size="icon" variant="secondary" className="w-8 h-8 rounded-full bg-white/90 text-gray-700 hover:text-green-600 hover:bg-white shadow-sm" onClick={(e) => { e.stopPropagation(); handleEditMenuItem(item); }}>
                           <Edit className="w-4 h-4" />
                         </Button>
                         <Button size="icon" variant="destructive" className="w-8 h-8 rounded-full bg-red-500/90 text-white hover:bg-red-600 shadow-sm" onClick={(e) => { e.stopPropagation(); handleDeleteMenuItem(item.id); }}>
                           <Trash2 className="w-4 h-4" />
                         </Button>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <div className="w-full">
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <h3 className="font-bold text-xl text-gray-900 group-hover:text-green-600 transition-colors line-clamp-1">
                              {item.name}
                            </h3>
                          </div>
                          <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200 px-2.5 py-0.5 font-medium text-xs">
                            {item.category}
                          </Badge>
                        </div>
                      </div>
                      <p className="text-gray-600 text-base leading-relaxed line-clamp-2">{item.description}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-8">
              <Card className="border-0 shadow-sm rounded-2xl bg-white overflow-hidden">
                <CardHeader className="border-b border-gray-50 bg-gray-50/50 p-6">
                  <CardTitle className="text-xl font-bold text-gray-900">آراء العملاء</CardTitle>
                  <CardDescription className="text-base text-gray-500 font-medium">
                    جميع التقييمات والتعليقات من العملاء الموثقين
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="h-64 flex items-center justify-center text-gray-400 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
                    <div className="flex flex-col items-center gap-3">
                      <Star className="w-8 h-8 text-gray-300" />
                      <p className="font-medium text-lg">لا توجد تقييمات حديثة</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="about" className="mt-8">
              <Card className="border-0 shadow-sm rounded-2xl bg-white overflow-hidden">
                <CardHeader className="border-b border-gray-50 bg-gray-50/50 p-6">
                  <CardTitle className="text-xl font-bold text-gray-900">معلومات المطعم والتواصل</CardTitle>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="grid md:grid-cols-2 gap-8 max-w-4xl">
                    <div className="space-y-6">
                      <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-100">
                        <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <Mail className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-500 mb-1">البريد الإلكتروني المخصص</div>
                          <div className="text-lg font-bold text-gray-900">{restaurant.email}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-100">
                        <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <Phone className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-500 mb-1">رقم هاتف المطعم</div>
                          <div className="text-lg font-bold text-gray-900" dir="ltr">{restaurant.phone}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-6">
                      <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-100">
                        <div className="w-12 h-12 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <MapPin className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-500 mb-1">العنوان بالتفصيل</div>
                          <div className="text-lg font-bold text-gray-900 leading-relaxed">{restaurant.address}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-100">
                        <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                          <Clock className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-500 mb-1">ساعات العمل الرسمية</div>
                          <div className="text-lg font-bold text-gray-900">{restaurant.openingHours}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <EditRestaurantSheet
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        onSave={handleRestaurantSave}
        restaurant={restaurant}
      />
      <MenuManagementSheet
        open={isMenuOpen}
        onOpenChange={setIsMenuOpen}
        onDelete={handleDeleteMenuItem}
        menuItem={selectedMenuItem}
        onSave={handleMenuSave}
      />
      <RestaurantSettingsSheet
        open={isSettingsOpen}
        onOpenChange={setIsSettingsOpen}
        onLogout={handleRestaurantLogout}
        onSave={handleRestaurantSettingsSave}
        settings={restaurantSettings}
      />
    </div>
  );
}
