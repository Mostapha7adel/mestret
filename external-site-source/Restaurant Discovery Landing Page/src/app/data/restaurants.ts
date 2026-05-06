export interface Restaurant {
  id: number;
  name: string;
  type: "restaurant" | "cafe" | "dessert" | "fastfood";
  image: string;
  rating: number;
  distance: string;
  offer: string;
  lat: number;
  lng: number;
  description: string;
  cuisines: string[];
  priceRange: string;
  phone: string;
  address: string;
  openHours: string;
  menu?: { name: string; price: string; image: string }[];
}

export const mockRestaurants: Restaurant[] = [
  {
    id: 1,
    name: "مطعم الياسمين الدمشقي",
    type: "restaurant",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800",
    rating: 4.8,
    distance: "1.1 كم",
    offer: "خصم 25% على وجبات الغداء",
    lat: 33.5138,
    lng: 36.2765,
    description: "مطعم دمشقي بطابع شرقي وجلسات هادئة قريب من قلب المدينة القديمة.",
    cuisines: ["سوري", "مشاوي", "شرقي"],
    priceRange: "$$",
    phone: "+963 11 222 3344",
    address: "سوق الحميدية، دمشق",
    openHours: "10:00 ص - 11:30 م",
    menu: [
      { name: "مشاوي مشكلة", price: "78,000 ل.س", image: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400" },
      { name: "فتة شامية", price: "42,000 ل.س", image: "https://images.unsplash.com/photo-1529042410759-befb1204b468?w=400" },
      { name: "تبولة", price: "24,000 ل.س", image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=400" },
    ],
  },
  {
    id: 2,
    name: "كافيه باب توما",
    type: "cafe",
    image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800",
    rating: 4.6,
    distance: "0.7 كم",
    offer: "اشتر قهوتين واحصل على حلو مجاني",
    lat: 33.5149,
    lng: 36.3111,
    description: "كافيه عصري في باب توما مناسب للعمل الخفيف والجلسات المسائية.",
    cuisines: ["قهوة", "حلويات", "مشروبات باردة"],
    priceRange: "$",
    phone: "+963 11 445 9988",
    address: "باب توما، دمشق",
    openHours: "8:00 ص - 12:00 م",
    menu: [
      { name: "لاتيه", price: "19,000 ل.س", image: "https://images.unsplash.com/photo-1561882468-9110e03e0f78?w=400" },
      { name: "سبانيش لاتيه", price: "22,000 ل.س", image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400" },
      { name: "تشيز كيك", price: "25,000 ل.س", image: "https://images.unsplash.com/photo-1524351199678-941a58a3df50?w=400" },
    ],
  },
  {
    id: 3,
    name: "مطعم قلعة حلب",
    type: "restaurant",
    image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800",
    rating: 4.9,
    distance: "2.4 كم",
    offer: "عرض عائلي لـ 4 أشخاص",
    lat: 36.2021,
    lng: 37.1343,
    description: "أطباق سورية ومتوسطية بإطلالة مميزة داخل أجواء مستوحاة من حلب القديمة.",
    cuisines: ["سوري", "مقبلات", "مأكولات بحرية"],
    priceRange: "$$$",
    phone: "+963 21 333 1122",
    address: "قرب قلعة حلب، حلب",
    openHours: "12:00 م - 1:00 ص",
    menu: [
      { name: "كباب حلبي", price: "82,000 ل.س", image: "https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400" },
      { name: "سمكة مشوية", price: "96,000 ل.س", image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400" },
      { name: "فتوش", price: "22,000 ل.س", image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=400" },
    ],
  },
  {
    id: 4,
    name: "حلويات النواعير",
    type: "dessert",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800",
    rating: 4.7,
    distance: "1.8 كم",
    offer: "خصم 20% على الحلويات العربية",
    lat: 35.1318,
    lng: 36.7578,
    description: "محل حلويات متخصص بالكنافة والبقلاوة مع تشكيلة يومية طازجة.",
    cuisines: ["حلويات", "كنافة", "بوظة عربية"],
    priceRange: "$$",
    phone: "+963 33 288 7788",
    address: "ساحة العاصي، حماة",
    openHours: "9:00 ص - 11:00 م",
    menu: [
      { name: "كنافة ناعمة", price: "28,000 ل.س", image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400" },
      { name: "بقلاوة بالفستق", price: "32,000 ل.س", image: "https://images.unsplash.com/photo-1571115177098-24ec42ed204d?w=400" },
      { name: "بوظة عربية", price: "24,000 ل.س", image: "https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400" },
    ],
  },
  {
    id: 5,
    name: "برجر الشام السريع",
    type: "fastfood",
    image: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=800",
    rating: 4.5,
    distance: "1.3 كم",
    offer: "وجبة كاملة مع بطاطا ومشروب",
    lat: 34.7308,
    lng: 36.7090,
    description: "مطعم سريع مناسب للطلب السريع والعائلات الصغيرة في وسط حمص.",
    cuisines: ["برجر", "وجبات سريعة", "دجاج"],
    priceRange: "$",
    phone: "+963 31 665 4400",
    address: "شارع الحضارة، حمص",
    openHours: "11:00 ص - 1:00 ص",
    menu: [
      { name: "تشيز برجر", price: "34,000 ل.س", image: "https://images.unsplash.com/photo-1550547660-d9450f859349?w=400" },
      { name: "كرسبي تشيكن", price: "31,000 ل.س", image: "https://images.unsplash.com/photo-1562967916-eb82221dfb92?w=400" },
      { name: "بطاطا ودجز", price: "14,000 ل.س", image: "https://images.unsplash.com/photo-1576107232684-1279f390859f?w=400" },
    ],
  },
  {
    id: 6,
    name: "بيتزا الساحل",
    type: "fastfood",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800",
    rating: 4.4,
    distance: "2.0 كم",
    offer: "بيتزا وسط + مشروب مجاني",
    lat: 35.5236,
    lng: 35.7908,
    description: "بيتزا إيطالية بطابع محلي وقائمة مناسبة للتجمعات على الساحل.",
    cuisines: ["بيتزا", "إيطالي", "باستا"],
    priceRange: "$$",
    phone: "+963 41 777 2211",
    address: "الكورنيش الجنوبي، اللاذقية",
    openHours: "12:00 م - 12:30 ص",
    menu: [
      { name: "بيتزا مارجريتا", price: "39,000 ل.س", image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400" },
      { name: "بيتزا بيبروني", price: "46,000 ل.س", image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400" },
      { name: "باستا ألفريدو", price: "41,000 ل.س", image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=400" },
    ],
  },
];
