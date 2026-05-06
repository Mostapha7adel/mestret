import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, Coffee, IceCream, MapPin, Menu, Pizza, User, UtensilsCrossed, X } from "lucide-react";
import { Link, useLocation } from "react-router";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  AUTH_EVENT_NAME,
  getStoredRestaurantProfile,
  getStoredUser,
  hasStoredRestaurantSession,
} from "../lib/auth";

type NavbarAccount =
  | {
      kind: "user";
      name: string;
      image: string;
      href: string;
      label: string;
    }
  | {
      kind: "restaurant";
      name: string;
      image: string;
      href: string;
      label: string;
    }
  | null;

const navLinks = [
  { label: "الرئيسية", href: "/" },
  { label: "الخريطة", href: "/map" },
  { label: "من نحن", href: "/about" },
];

const categoryLinks = [
  { id: "all", label: "كل الأماكن", icon: MapPin },
  { id: "restaurant", label: "مطاعم", icon: UtensilsCrossed },
  { id: "cafe", label: "كافيهات", icon: Coffee },
  { id: "dessert", label: "حلويات", icon: IceCream },
  { id: "fastfood", label: "وجبات سريعة", icon: Pizza },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const activeCategory = new URLSearchParams(location.search).get("category");

  function getCurrentAccount(): NavbarAccount {
    if (hasStoredRestaurantSession()) {
      const restaurant = getStoredRestaurantProfile();
      return {
        kind: "restaurant",
        name: restaurant.name,
        image: restaurant.logo,
        href: "/restaurant-profile",
        label: "بروفايل المطعم",
      };
    }

    const user = getStoredUser();
    if (!user) return null;

    return {
      kind: "user",
      name: user.name,
      image: user.avatar,
      href: "/profile",
      label: "البروفايل",
    };
  }

  const [currentAccount, setCurrentAccount] = useState<NavbarAccount>(() => getCurrentAccount());

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const syncUser = () => setCurrentAccount(getCurrentAccount());

    window.addEventListener("storage", syncUser);
    window.addEventListener(AUTH_EVENT_NAME, syncUser);

    return () => {
      window.removeEventListener("storage", syncUser);
      window.removeEventListener(AUTH_EVENT_NAME, syncUser);
    };
  }, []);

  const isCategoryActive = Boolean(activeCategory);
  const isMapPage = location.pathname === "/map";
  const isDesktopViewport = typeof window === "undefined" ? true : window.innerWidth >= 768;

  function getCategoryHref(categoryId: string, forceMobileMap?: boolean) {
    if (forceMobileMap || !isDesktopViewport) {
      return `/map?category=${categoryId}&nearby=1`;
    }
    return `/restaurants?category=${categoryId}`;
  }

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-0 left-0 right-0 z-[950] transition-all duration-300 ${
        isMapPage
          ? "border-b border-white/25 bg-white/22 shadow-sm backdrop-blur-2xl"
          : isScrolled
            ? "border-b border-gray-200 bg-white/90 shadow-sm backdrop-blur-md"
            : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4">
        <div className="grid h-20 grid-cols-[1fr_auto_1fr] items-center gap-4">
          <div className="hidden md:flex items-center">
            {currentAccount ? (
              <Link to={currentAccount.href} className="mr-auto">
                <button className="group relative">
                  <div className="absolute inset-0 rounded-full bg-green-500 opacity-0 blur-md transition-opacity group-hover:opacity-20"></div>
                  <div className="relative flex items-center gap-3 rounded-full border border-gray-200 bg-white/90 px-3 py-2 font-bold text-gray-900 shadow-md transition-all hover:border-green-200 hover:bg-white">
                    <Avatar className="h-10 w-10 border border-gray-100">
                      <AvatarImage src={currentAccount.image} alt={currentAccount.name} />
                      <AvatarFallback className="bg-green-100 text-green-700">
                        {currentAccount.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-right">
                      <div className="text-sm leading-4 text-gray-500">{currentAccount.label}</div>
                      <div className="max-w-[120px] truncate text-sm text-gray-900">{currentAccount.name}</div>
                    </div>
                  </div>
                </button>
              </Link>
            ) : (
              <Link to="/login" className="mr-auto">
                <button className="group relative">
                  <div className="absolute inset-0 rounded-full bg-green-500 opacity-0 blur-md transition-opacity group-hover:opacity-30"></div>
                  <div className="relative flex items-center gap-2 rounded-full bg-green-500 px-6 py-2 font-bold text-white shadow-md transition-all hover:bg-green-600">
                    <User className="h-4 w-4" />
                    تسجيل الدخول
                  </div>
                </button>
              </Link>
            )}
          </div>

          <div className="hidden md:flex items-center justify-center gap-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href;
              return (
                <Link key={link.href} to={link.href}>
                  <motion.div className="relative" whileHover={{ y: -2 }}>
                    <span
                      className={`font-medium transition-colors ${
                        isActive
                          ? "text-green-600"
                          : "text-gray-600 hover:text-green-500"
                      }`}
                    >
                      {link.label}
                    </span>
                    {isActive ? (
                      <motion.div
                        layoutId="navbar-indicator"
                        className="absolute -bottom-1 left-0 right-0 h-0.5 bg-green-500"
                        initial={false}
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    ) : null}
                  </motion.div>
                </Link>
              );
            })}

            <DropdownMenu dir="rtl">
              <DropdownMenuTrigger asChild>
                <button className="relative flex items-center gap-2 font-medium text-gray-600 transition-colors hover:text-green-500 focus:outline-none">
                  <span className={isCategoryActive ? "text-green-600" : ""}>Category</span>
                  <ChevronDown className={`h-4 w-4 ${isCategoryActive ? "text-green-600" : ""}`} />
                  {isCategoryActive ? (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute -bottom-1 left-0 right-0 h-0.5 bg-green-500"
                      initial={false}
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  ) : null}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="center" className="w-56 rounded-2xl border-gray-200 p-2">
                <DropdownMenuLabel className="text-right text-gray-500">التصنيفات</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {categoryLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem key={item.id} asChild className="rounded-xl px-3 py-2.5">
                      <Link to={getCategoryHref(item.id)} className="flex items-center justify-between text-right font-medium">
                        <span>{item.label}</span>
                        <Icon className="h-4 w-4 text-green-600" />
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Link to="/">
              <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 rounded-full bg-green-500 opacity-30 blur-md"></div>
                  <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-green-500 shadow-md">
                    <MapPin className="h-6 w-6 text-white" />
                  </div>
                </div>
                <span className="text-2xl font-bold text-gray-900">mstret</span>
              </motion.div>
            </Link>

            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="rounded-lg p-2 text-gray-900 transition-colors md:hidden"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-gray-100 bg-white/95 shadow-xl backdrop-blur-md md:hidden"
          >
            <div className="container mx-auto space-y-4 px-4 py-4">
              {navLinks.map((link, index) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link key={link.href} to={link.href}>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.08 }}
                      className={`block py-3 font-medium transition-colors ${
                        isActive
                          ? "text-green-600"
                          : "text-gray-600 hover:text-green-500"
                      }`}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {link.label}
                    </motion.div>
                  </Link>
                );
              })}

              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-3">
                <p className="mb-2 text-sm font-bold text-gray-900">Category</p>
                <div className="space-y-1">
                  {categoryLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link key={item.id} to={getCategoryHref(item.id, true)} onClick={() => setIsMobileMenuOpen(false)}>
                        <div className="flex items-center justify-between rounded-xl px-3 py-2.5 text-gray-700 transition-colors hover:bg-white hover:text-green-600">
                          <span>{item.label}</span>
                          <Icon className="h-4 w-4 text-green-600" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {currentAccount ? (
                <Link to={currentAccount.href} className="block" onClick={() => setIsMobileMenuOpen(false)}>
                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900">{currentAccount.label}</div>
                      <div className="text-sm text-gray-500">{currentAccount.name}</div>
                    </div>
                    <Avatar className="h-12 w-12 border border-gray-100">
                      <AvatarImage src={currentAccount.image} alt={currentAccount.name} />
                      <AvatarFallback className="bg-green-100 text-green-700">
                        {currentAccount.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </Link>
              ) : (
                <Link to="/login" className="block">
                  <button
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 px-6 py-3 font-bold text-white shadow-md transition-all hover:bg-green-600"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <User className="h-5 w-5" />
                    تسجيل الدخول
                  </button>
                </Link>
              )}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.nav>
  );
}
