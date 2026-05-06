import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  BadgePercent,
  Clock,
  Compass,
  Coffee,
  Crosshair,
  IceCream,
  MapPin,
  Navigation,
  Phone,
  Pizza,
  Search,
  Star,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useLocation } from "react-router";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "../components/ui/drawer";
import { type Restaurant } from "../data/restaurants";
import { publicApi } from "../lib/public-api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

type UserLocation = {
  lat: number;
  lng: number;
};

type RouteStep = {
  instruction: string;
  distanceLabel: string;
};

type RouteSummary = {
  coordinates: [number, number][];
  distanceKm: number;
  durationMin: number;
  steps: RouteStep[];
};

type FilterId = "all" | Restaurant["type"];

const syriaCenter: [number, number] = [34.8021, 38.9968];

const filterTypes = [
  { id: "all", label: "كل الأماكن", icon: MapPin },
  { id: "cafe", label: "كافيهات", icon: Coffee },
  { id: "restaurant", label: "مطاعم", icon: UtensilsCrossed },
  { id: "dessert", label: "حلويات", icon: IceCream },
  { id: "fastfood", label: "وجبات سريعة", icon: Pizza },
] as const;

function normalizeSearchText(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ـ/g, "");
}

function formatDistance(distanceInMeters: number) {
  if (distanceInMeters >= 1000) {
    return `${(distanceInMeters / 1000).toFixed(1)} كم`;
  }
  return `${Math.round(distanceInMeters)} م`;
}

function haversineDistance(a: UserLocation, b: UserLocation) {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

function markerClass(type: Restaurant["type"]) {
  switch (type) {
    case "cafe":
      return "syria-map-marker cafe";
    case "dessert":
      return "syria-map-marker dessert";
    case "fastfood":
      return "syria-map-marker fastfood";
    default:
      return "syria-map-marker restaurant";
  }
}

function createMarkerIcon(restaurant: Restaurant, isSelected: boolean) {
  return L.divIcon({
    className: "syria-map-icon-wrapper",
    html: `<div class="${markerClass(restaurant.type)}${isSelected ? " selected" : ""}"><span style="background-image:url('${restaurant.image}')" aria-hidden="true"></span></div>`,
    iconSize: [44, 58],
    iconAnchor: [22, 58],
    popupAnchor: [0, -46],
  });
}

function createUserIcon() {
  return L.divIcon({
    className: "syria-user-icon-wrapper",
    html: '<div class="syria-user-marker"><span></span></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  });
}

function translateModifier(modifier?: string) {
  switch (modifier) {
    case "left":
      return "يسارًا";
    case "right":
      return "يمينًا";
    case "slight left":
      return "يسارًا قليلًا";
    case "slight right":
      return "يمينًا قليلًا";
    case "sharp left":
      return "يسارًا بشكل حاد";
    case "sharp right":
      return "يمينًا بشكل حاد";
    case "straight":
      return "للأمام";
    case "uturn":
      return "مع دوران للخلف";
    default:
      return "";
  }
}

function stepInstruction(step: any) {
  const name = step.name ? ` عبر ${step.name}` : "";
  const maneuverType = step.maneuver?.type;
  const modifier = translateModifier(step.maneuver?.modifier);

  switch (maneuverType) {
    case "depart":
      return `ابدأ من موقعك${name}`;
    case "arrive":
      return "وصلت إلى المطعم";
    case "roundabout":
      return `ادخل الدوار ثم تابع ${modifier || "إلى المخرج المناسب"}${name}`;
    case "turn":
      return `انعطف ${modifier}${name}`;
    case "fork":
      return `خذ التفريعة ${modifier}${name}`;
    case "merge":
      return `اندمج ${modifier}${name}`;
    case "end of road":
      return `عند نهاية الطريق انعطف ${modifier}${name}`;
    case "continue":
    case "new name":
      return `تابع السير${name}`;
    default:
      return `اتبع الطريق${name}`;
  }
}

function getTypeIcon(type?: Restaurant["type"]) {
  switch (type) {
    case "cafe":
      return Coffee;
    case "dessert":
      return IceCream;
    case "fastfood":
      return Pizza;
    default:
      return UtensilsCrossed;
  }
}

function getTypeLabel(type: Restaurant["type"]) {
  return filterTypes.find((filter) => filter.id === type)?.label ?? "مطاعم";
}

export function MapPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<FilterId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [draftSearchQuery, setDraftSearchQuery] = useState("");
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isRouting, setIsRouting] = useState(false);
  const [mapError, setMapError] = useState("");
  const [mapCenter, setMapCenter] = useState<UserLocation>({
    lat: syriaCenter[0],
    lng: syriaCenter[1],
  });
  const [showSearchAreaPrompt, setShowSearchAreaPrompt] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<"selected" | "offers" | "places">("selected");
  const [heading, setHeading] = useState<number | null>(null);
  const [isCompassActive, setIsCompassActive] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const location = useLocation();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);
  const isProgrammaticMoveRef = useRef(false);

  function normalizeHeading(value: number) {
    return (value % 360 + 360) % 360;
  }

  function readHeading(
    event: DeviceOrientationEvent & {
      webkitCompassHeading?: number;
    },
  ) {
    if (typeof event.webkitCompassHeading === "number") {
      return normalizeHeading(event.webkitCompassHeading);
    }

    if (typeof event.alpha === "number") {
      return normalizeHeading(360 - event.alpha);
    }

    return null;
  }

  function selectRestaurant(restaurant: Restaurant, options?: { openDetails?: boolean }) {
    setSelectedRestaurant(restaurant);
    setRouteSummary(null);
    setShowSearchAreaPrompt(false);

    if (options?.openDetails && typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileTab("selected");
      setIsMobileDrawerOpen(true);
    }
  }

  function openMobilePanel(tab: "selected" | "offers" | "places") {
    setMobileTab(tab);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setIsMobileDrawerOpen(true);
    }
  }

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await publicApi.listRestaurants({ limit: 200, sort: "rating" });
        if (!mounted) return;
        setRestaurants(data);
      } catch {
        if (!mounted) return;
        setMapError("تعذر تحميل بيانات المطاعم من الخادم.");
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const restaurantId = params.get("restaurant");
    const category = params.get("category");

    if (category && filterTypes.some((filter) => filter.id === category)) {
      setSelectedFilter(category as FilterId);
    } else if (!category) {
      setSelectedFilter("all");
    }

    if (restaurantId) {
      const currentRestaurant = restaurants.find((restaurant) => restaurant.id === Number(restaurantId));
      if (currentRestaurant) {
        setSelectedRestaurant(currentRestaurant);
      }
    }
  }, [location.search, restaurants]);

  const nearbyMode = useMemo(() => {
    return new URLSearchParams(location.search).get("nearby") === "1";
  }, [location.search]);

  const filteredRestaurants = useMemo(() => {
    const results = restaurants.filter((restaurant) => {
      const matchesFilter = selectedFilter === "all" || restaurant.type === selectedFilter;
      const normalizedSearch = normalizeSearchText(searchQuery);
      const searchableText = normalizeSearchText([
        restaurant.name,
        restaurant.address,
        restaurant.description,
        restaurant.offer,
        restaurant.phone,
        getTypeLabel(restaurant.type),
        ...restaurant.cuisines,
      ].join(" "));
      const matchesSearch =
        normalizedSearch === "" ||
        searchableText.includes(normalizedSearch);
      return matchesFilter && matchesSearch;
    });

    if (nearbyMode && userLocation) {
      return [...results].sort((a, b) => {
        const first = haversineDistance(userLocation, { lat: a.lat, lng: a.lng });
        const second = haversineDistance(userLocation, { lat: b.lat, lng: b.lng });
        return first - second;
      });
    }

    return results;
  }, [nearbyMode, restaurants, searchQuery, selectedFilter, userLocation]);

  const searchSuggestions = useMemo(() => {
    const normalizedDraft = normalizeSearchText(draftSearchQuery);
    if (normalizedDraft === "") return [];

    return restaurants
      .filter((restaurant) => {
        const matchesFilter = selectedFilter === "all" || restaurant.type === selectedFilter;
        const searchableText = normalizeSearchText([
          restaurant.name,
          restaurant.address,
          restaurant.description,
          restaurant.offer,
          getTypeLabel(restaurant.type),
          ...restaurant.cuisines,
        ].join(" "));
        return matchesFilter && searchableText.includes(normalizedDraft);
      })
      .slice(0, 6);
  }, [draftSearchQuery, restaurants, selectedFilter]);

  const hasDraftSearch = normalizeSearchText(draftSearchQuery) !== "";
  const shouldShowSearchPanel = isSearchFocused && hasDraftSearch;

  const offerHighlights = useMemo(() => {
    const withOffers = filteredRestaurants.filter((restaurant) => restaurant.offer.trim() !== "");
    const sorted = [...withOffers].sort((a, b) => {
      if (!userLocation) return b.rating - a.rating;
      const first = haversineDistance(userLocation, { lat: a.lat, lng: a.lng });
      const second = haversineDistance(userLocation, { lat: b.lat, lng: b.lng });
      return first - second;
    });

    return sorted.slice(0, 4).map((restaurant) => ({
      ...restaurant,
      proximityLabel: userLocation
        ? formatDistance(haversineDistance(userLocation, { lat: restaurant.lat, lng: restaurant.lng }) * 1000)
        : restaurant.distance,
    }));
  }, [filteredRestaurants, userLocation]);

  useEffect(() => {
    if (!selectedRestaurant && filteredRestaurants.length > 0) {
      setSelectedRestaurant(filteredRestaurants[0]);
      return;
    }

    if (selectedRestaurant && !filteredRestaurants.some((restaurant) => restaurant.id === selectedRestaurant.id)) {
      setSelectedRestaurant(filteredRestaurants[0] ?? null);
      setRouteSummary(null);
    }
  }, [filteredRestaurants, selectedRestaurant]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: syriaCenter,
      zoom: 7,
      zoomControl: false,
      scrollWheelZoom: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: "bottomleft" }).addTo(map);

    const markersLayer = L.layerGroup().addTo(map);

    map.on("moveend", () => {
      const center = map.getCenter();
      setMapCenter({ lat: center.lat, lng: center.lng });

      if (isProgrammaticMoveRef.current) {
        isProgrammaticMoveRef.current = false;
        return;
      }

      setShowSearchAreaPrompt(true);
    });

    mapRef.current = map;
    markersLayerRef.current = markersLayer;
    setMapCenter({ lat: map.getCenter().lat, lng: map.getCenter().lng });

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const markersLayer = markersLayerRef.current;
    if (!map || !markersLayer) return;

    markersLayer.clearLayers();

    filteredRestaurants.forEach((restaurant) => {
      const isSelected = restaurant.id === selectedRestaurant?.id;
      const marker = L.marker([restaurant.lat, restaurant.lng], {
        icon: createMarkerIcon(restaurant, isSelected),
      });

      marker.bindPopup(
        `<div style="min-width:160px;text-align:right">
          <div style="font-weight:700;color:#111827">${restaurant.name}</div>
          <div style="margin-top:4px;font-size:12px;color:#6b7280">${restaurant.address}</div>
          <div style="margin-top:6px;font-size:12px;color:#16a34a;font-weight:700">${restaurant.offer}</div>
        </div>`,
      );

      marker.on("click", () => {
        selectRestaurant(restaurant, { openDetails: true });
      });

      marker.addTo(markersLayer);
    });
  }, [filteredRestaurants, selectedRestaurant]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedRestaurant) return;

    isProgrammaticMoveRef.current = true;
    map.flyTo([selectedRestaurant.lat, selectedRestaurant.lng], 13, {
      animate: true,
      duration: 0.9,
    });
  }, [selectedRestaurant]);

  useEffect(() => {
    if (!nearbyMode || filteredRestaurants.length === 0) return;

    let isCancelled = false;

    async function focusNearbyCategory() {
      const currentLocation = await ensureUserLocation();
      const map = mapRef.current;
      if (!currentLocation || !map || isCancelled) return;

      const nearestRestaurant = filteredRestaurants.reduce((closest, restaurant) => {
        const closestDistance = haversineDistance(currentLocation, { lat: closest.lat, lng: closest.lng });
        const nextDistance = haversineDistance(currentLocation, { lat: restaurant.lat, lng: restaurant.lng });
        return nextDistance < closestDistance ? restaurant : closest;
      });

      isProgrammaticMoveRef.current = true;
      map.flyTo([currentLocation.lat, currentLocation.lng], 14, {
        animate: true,
        duration: 0.9,
      });

      setSelectedRestaurant(nearestRestaurant);
      setShowSearchAreaPrompt(false);
    }

    focusNearbyCategory();

    return () => {
      isCancelled = true;
    };
  }, [filteredRestaurants, nearbyMode]);

  useEffect(() => {
    const map = mapRef.current;
    const normalizedSearch = normalizeSearchText(searchQuery);
    if (!map || normalizedSearch === "") return;

    if (filteredRestaurants.length === 0) {
      setRouteSummary(null);
      return;
    }

    isProgrammaticMoveRef.current = true;

    if (filteredRestaurants.length === 1) {
      const firstResult = filteredRestaurants[0];
      setSelectedRestaurant(firstResult);
      map.flyTo([firstResult.lat, firstResult.lng], 15, {
        animate: true,
        duration: 0.8,
      });
    } else {
      const bounds = L.latLngBounds(
        filteredRestaurants.map((restaurant) => [restaurant.lat, restaurant.lng] as [number, number]),
      );
      map.fitBounds(bounds, {
        padding: [48, 48],
      });
    }

    setShowSearchAreaPrompt(false);
  }, [filteredRestaurants, searchQuery]);

  useEffect(() => {
    if (!isCompassActive || typeof window === "undefined") return;

    const handleOrientation = (
      event: DeviceOrientationEvent & {
        webkitCompassHeading?: number;
      },
    ) => {
      const nextHeading = readHeading(event);
      if (nextHeading !== null) {
        setHeading(nextHeading);
      }
    };

    window.addEventListener("deviceorientationabsolute", handleOrientation as EventListener);
    window.addEventListener("deviceorientation", handleOrientation as EventListener);

    return () => {
      window.removeEventListener("deviceorientationabsolute", handleOrientation as EventListener);
      window.removeEventListener("deviceorientation", handleOrientation as EventListener);
    };
  }, [isCompassActive]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userLocation) {
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
      return;
    }

    if (!userMarkerRef.current) {
      userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        icon: createUserIcon(),
      }).addTo(map);
      userMarkerRef.current.bindPopup("موقعك الحالي");
    } else {
      userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
    }
  }, [userLocation]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routeLayerRef.current) {
      routeLayerRef.current.remove();
      routeLayerRef.current = null;
    }

    if (!routeSummary) return;

    routeLayerRef.current = L.polyline(routeSummary.coordinates, {
      color: "#0f766e",
      weight: 6,
      opacity: 0.9,
      lineCap: "round",
      lineJoin: "round",
    }).addTo(map);

    isProgrammaticMoveRef.current = true;
    map.fitBounds(routeLayerRef.current.getBounds(), {
      padding: [40, 40],
    });
  }, [routeSummary]);

  async function ensureUserLocation() {
    if (userLocation) return userLocation;

    if (!navigator.geolocation) {
      setMapError("المتصفح الحالي لا يدعم تحديد الموقع.");
      return null;
    }

    setIsLocating(true);
    setMapError("");

    return new Promise<UserLocation | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const nextLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setUserLocation(nextLocation);
          setIsLocating(false);
          resolve(nextLocation);
        },
        () => {
          setMapError("تعذر تحديد موقعك. اسمح بالوصول للموقع ثم جرّب مرة أخرى.");
          setIsLocating(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
      );
    });
  }

  async function enableCompass() {
    if (typeof window === "undefined" || typeof window.DeviceOrientationEvent === "undefined") {
      setMapError("البوصلة غير مدعومة على هذا الجهاز.");
      return false;
    }

    const orientationEvent = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    if (typeof orientationEvent.requestPermission === "function") {
      try {
        const permission = await orientationEvent.requestPermission();
        if (permission !== "granted") {
          setMapError("اسمح بالوصول إلى البوصلة ليظهر اتجاهك على الخريطة.");
          return false;
        }
      } catch {
        setMapError("تعذر تشغيل البوصلة الآن. جرّب مرة أخرى.");
        return false;
      }
    }

    setMapError("");
    setIsCompassActive(true);
    return true;
  }

  async function handleCompassPress() {
    const currentLocation = await ensureUserLocation();
    if (!currentLocation) return;

    const map = mapRef.current;
    if (map) {
      isProgrammaticMoveRef.current = true;
      map.flyTo([currentLocation.lat, currentLocation.lng], Math.max(map.getZoom(), 15), {
        animate: true,
        duration: 0.9,
      });
    }

    await enableCompass();
  }

  async function handleNearestRestaurant() {
    const currentLocation = await ensureUserLocation();
    if (!currentLocation || filteredRestaurants.length === 0) return;

    const nearestRestaurant = filteredRestaurants.reduce((closest, restaurant) => {
      const closestDistance = haversineDistance(currentLocation, { lat: closest.lat, lng: closest.lng });
      const nextDistance = haversineDistance(currentLocation, { lat: restaurant.lat, lng: restaurant.lng });
      return nextDistance < closestDistance ? restaurant : closest;
    });

    selectRestaurant(nearestRestaurant, { openDetails: true });
    setMobileTab("selected");
  }

  function applySearch(nextQuery = draftSearchQuery) {
    setSearchQuery(nextQuery);
    setDraftSearchQuery(nextQuery);
    setIsSearchFocused(false);
  }

  function handleSuggestionSelect(restaurant: Restaurant) {
    setDraftSearchQuery(restaurant.name);
  }

  function clearDraftSearch() {
    setDraftSearchQuery("");
    setSearchQuery("");
    setIsSearchFocused(false);
  }

  async function handleNearestOffer() {
    const currentLocation = await ensureUserLocation();
    const offerRestaurants = filteredRestaurants.filter((restaurant) => restaurant.offer.trim() !== "");
    if (!currentLocation || offerRestaurants.length === 0) return;

    const nearestOffer = offerRestaurants.reduce((closest, restaurant) => {
      const closestDistance = haversineDistance(currentLocation, { lat: closest.lat, lng: closest.lng });
      const nextDistance = haversineDistance(currentLocation, { lat: restaurant.lat, lng: restaurant.lng });
      return nextDistance < closestDistance ? restaurant : closest;
    });

    selectRestaurant(nearestOffer, { openDetails: true });
    setMobileTab("offers");
  }

  function handleSearchInArea() {
    const map = mapRef.current;
    if (!map || filteredRestaurants.length === 0) return;

    const bounds = map.getBounds();
    const inView = filteredRestaurants.filter((restaurant) =>
      bounds.contains([restaurant.lat, restaurant.lng] as L.LatLngExpression),
    );
    const source = inView.length > 0 ? inView : filteredRestaurants;

    const nearestToCenter = source.reduce((closest, restaurant) => {
      const closestDistance = haversineDistance(mapCenter, { lat: closest.lat, lng: closest.lng });
      const nextDistance = haversineDistance(mapCenter, { lat: restaurant.lat, lng: restaurant.lng });
      return nextDistance < closestDistance ? restaurant : closest;
    });

    selectRestaurant(nearestToCenter, { openDetails: true });
    setShowSearchAreaPrompt(false);
    setMobileTab("selected");
  }

  async function handleRouteToRestaurant() {
    if (!selectedRestaurant) return;

    const currentLocation = await ensureUserLocation();
    if (!currentLocation) return;

    setIsRouting(true);
    setMapError("");

    try {
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${currentLocation.lng},${currentLocation.lat};${selectedRestaurant.lng},${selectedRestaurant.lat}?overview=full&geometries=geojson&steps=true`,
      );

      if (!response.ok) {
        throw new Error("Route request failed");
      }

      const data = await response.json();
      const route = data.routes?.[0];

      if (!route) {
        throw new Error("No route");
      }

      const steps = (route.legs ?? [])
        .flatMap((leg: any) => leg.steps ?? [])
        .slice(0, 6)
        .map((step: any) => ({
          instruction: stepInstruction(step),
          distanceLabel: formatDistance(step.distance),
        }));

      setRouteSummary({
        coordinates: route.geometry.coordinates.map(
          (coordinate: [number, number]) => [coordinate[1], coordinate[0]] as [number, number],
        ),
        distanceKm: route.distance / 1000,
        durationMin: route.duration / 60,
        steps,
      });
    } catch {
      setMapError("تعذر إنشاء المسار الآن. جرّب مرة أخرى بعد قليل.");
    } finally {
      setIsRouting(false);
    }
  }

  const SelectedIcon = getTypeIcon(selectedRestaurant?.type);
  const selectedRestaurantCard = selectedRestaurant ? (
    <div className="overflow-hidden rounded-[28px] border border-gray-200 bg-white shadow-sm">
      <div className="relative h-64">
        <img
          src={selectedRestaurant.image}
          alt={selectedRestaurant.name}
          className="h-full w-full object-cover"
        />
        <button
          onClick={() => setRouteSummary(null)}
          className="absolute left-4 top-4 rounded-full bg-white/90 p-2 shadow-md backdrop-blur-sm transition-colors hover:bg-white"
        >
          <ArrowRight className="h-5 w-5 text-gray-900" />
        </button>
        <div className="absolute bottom-4 right-4 rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-gray-900 shadow-md">
          {getTypeLabel(selectedRestaurant.type)}
        </div>
      </div>

      <div className="p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="text-right">
            <h3 className="text-2xl font-bold text-gray-900">{selectedRestaurant.name}</h3>
            <p className="mt-1 text-sm text-gray-500">{selectedRestaurant.address}</p>
          </div>
          <div className="flex items-center gap-1 rounded-full bg-yellow-50 px-3 py-1.5 font-bold text-yellow-700">
            <Star className="h-4 w-4 fill-current" />
            {selectedRestaurant.rating}
          </div>
        </div>

        <p className="mb-4 leading-relaxed text-gray-600">{selectedRestaurant.description}</p>

        <div className="mb-4 flex flex-wrap gap-2">
                {selectedRestaurant.cuisines.map((cuisine, index) => (
                  <span key={`${cuisine}-${index}`} className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
                    {cuisine}
                  </span>
                ))}
        </div>

        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-green-100 bg-green-50 p-4">
          <div className="text-right">
            <p className="mb-1 text-xs font-bold text-green-600">العرض الحالي</p>
            <p className="font-bold text-green-800">{selectedRestaurant.offer}</p>
          </div>
          <SelectedIcon className="h-6 w-6 shrink-0 text-green-600" />
        </div>

        <button
          onClick={handleRouteToRestaurant}
          disabled={isRouting}
          className="mb-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-green-500 px-4 py-3.5 font-bold text-white shadow-lg shadow-green-500/20 transition-all hover:bg-green-600 disabled:opacity-60"
        >
          <Navigation className="h-4 w-4" />
          {isRouting ? "جار تجهيز الاتجاه..." : "ابدأ الاتجاه"}
        </button>

        <div className="grid gap-3 text-sm text-gray-600 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl bg-gray-50 px-4 py-3">
            <MapPin className="h-4 w-4 shrink-0 text-green-500" />
            <span>{selectedRestaurant.distance}</span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-gray-50 px-4 py-3">
            <Clock className="h-4 w-4 shrink-0 text-green-500" />
            <span>{selectedRestaurant.openHours}</span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-gray-50 px-4 py-3">
            <Phone className="h-4 w-4 shrink-0 text-green-500" />
            <span dir="ltr">{selectedRestaurant.phone}</span>
          </div>
        </div>

        {routeSummary ? (
          <div className="mt-5 rounded-2xl border border-gray-100 bg-gray-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-bold text-gray-900">خط السير</h4>
              <span className="text-xs font-bold text-green-700">
                {routeSummary.distanceKm.toFixed(1)} كم
              </span>
            </div>
            <div className="space-y-2">
              {routeSummary.steps.map((step, index) => (
                <div key={`${step.instruction}-${index}`} className="flex items-start justify-between gap-3 text-sm">
                  <span className="shrink-0 text-gray-500">{step.distanceLabel}</span>
                  <span className="text-right leading-6 text-gray-700">{step.instruction}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-2xl border border-dashed border-gray-200 px-4 py-3 text-right text-sm text-gray-500">
            اضغط "ابدأ الاتجاه" ليظهر لك المسار الفعلي من موقعك إلى المطعم.
          </div>
        )}
      </div>
    </div>
  ) : (
    <div className="rounded-[28px] border border-gray-200 bg-white p-5 text-right text-sm text-gray-500 shadow-sm">
      لا يوجد مكان محدد حاليًا.
    </div>
  );

  const offersList = (
    <div id="offers" className="rounded-[28px] border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <div className="text-right">
          <h3 className="font-bold text-gray-900">العروض القريبة</h3>
          <p className="text-sm text-gray-500">
            {userLocation ? "مرتبة حسب قربها من موقعك" : "أفضل العروض المتاحة الآن"}
          </p>
        </div>
        <button
          onClick={handleNearestOffer}
          disabled={isLocating}
          className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-sm font-bold text-green-700 transition-all hover:border-green-300 hover:bg-green-100 disabled:opacity-60"
        >
          <BadgePercent className="h-4 w-4" />
          أقرب عرض
        </button>
      </div>

      <div className="space-y-3">
        {offerHighlights.map((restaurant) => (
          <button
            key={`offer-${restaurant.id}`}
            onClick={() => {
              selectRestaurant(restaurant, { openDetails: true });
              setMobileTab("selected");
            }}
            className={`w-full rounded-2xl border p-3 text-right transition-all ${
              selectedRestaurant?.id === restaurant.id
                ? "border-green-300 bg-green-50"
                : "border-gray-100 bg-white hover:border-green-200 hover:shadow-sm"
            }`}
          >
            <div className="mb-3 flex gap-3">
              <img
                src={restaurant.image}
                alt={restaurant.name}
                className="h-20 w-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="line-clamp-1 text-sm font-bold text-gray-900">{restaurant.name}</span>
                  <span className="shrink-0 rounded-full bg-gray-100 px-2 py-1 text-[11px] font-bold text-gray-600">
                    {restaurant.proximityLabel}
                  </span>
                </div>
                <p className="mb-2 line-clamp-1 text-xs text-gray-500">{restaurant.address}</p>
                <p className="line-clamp-2 text-sm font-bold leading-6 text-green-700">{restaurant.offer}</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                {getTypeLabel(restaurant.type)}
              </span>
              <span className="flex items-center gap-1 text-xs font-bold text-yellow-600">
                <Star className="h-3 w-3 fill-current" />
                {restaurant.rating}
              </span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const placesList = (
    <div className="rounded-[28px] border border-gray-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-right">
          <h3 className="font-bold text-gray-900">الأماكن المتاحة</h3>
          <p className="text-sm text-gray-500">نتائج البحث الحالية على الخريطة</p>
        </div>
        <span className="text-sm font-medium text-gray-500">{filteredRestaurants.length} نتيجة</span>
      </div>

      <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1">
        {filteredRestaurants.map((restaurant) => (
          <button
            key={restaurant.id}
            onClick={() => {
              selectRestaurant(restaurant, { openDetails: true });
              setMobileTab("selected");
            }}
            className={`flex w-full gap-3 rounded-2xl border p-3 text-right transition-all ${
              selectedRestaurant?.id === restaurant.id
                ? "border-green-300 bg-green-50"
                : "border-gray-100 bg-white hover:border-green-200 hover:shadow-sm"
            }`}
          >
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="h-20 w-20 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="line-clamp-1 text-sm font-bold text-gray-900">{restaurant.name}</span>
                <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-yellow-600">
                  <Star className="h-3 w-3 fill-current" />
                  {restaurant.rating}
                </span>
              </div>
              <p className="mb-2 line-clamp-1 text-xs text-gray-500">{restaurant.address}</p>
              <p className="mb-2 line-clamp-1 text-xs font-bold text-green-700">{restaurant.offer}</p>
              <div className="flex flex-wrap gap-1">
                {restaurant.cuisines.slice(0, 2).map((cuisine, index) => (
                  <span key={`${restaurant.id}-${cuisine}-${index}`} className="rounded-full bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-600">
                    {cuisine}
                  </span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen bg-gray-50">
      <div className="w-full px-0 py-0">
        <div className="relative overflow-hidden bg-white">
          <div ref={mapContainerRef} className="h-[100dvh] min-h-[100dvh]"></div>

          <div className="pointer-events-none absolute inset-x-0 top-0 z-[600] flex justify-center px-3 pt-[4.8rem] pb-2 md:px-5 md:pt-[5.7rem] md:pb-0">
            <div className="pointer-events-auto flex w-full max-w-[76rem] flex-col gap-2 md:flex-row md:items-start">
              <div className="w-full rounded-[24px] border border-white/45 bg-transparent p-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] backdrop-blur-[2px] md:max-w-[24rem]">
                <motion.div
                  layout
                  transition={{ type: "spring", stiffness: 340, damping: 28 }}
                  className={`overflow-hidden rounded-[24px] border border-white/70 bg-white/84 shadow-sm backdrop-blur-xl ${
                    shouldShowSearchPanel ? "rounded-[28px]" : ""
                  }`}
                >
                  <div className="relative px-2 py-2">
                    <Search className="absolute right-5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="ابحث عن مطعم، كافيه، أو مدينة..."
                      value={draftSearchQuery}
                      onChange={(event) => setDraftSearchQuery(event.target.value)}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() => {
                        window.setTimeout(() => setIsSearchFocused(false), 140);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          applySearch();
                        }
                      }}
                      className="w-full rounded-full bg-transparent py-2.5 pr-11 pl-[8.5rem] text-[15px] font-medium text-gray-900 placeholder-gray-500 transition-all focus:outline-none md:py-3 md:pr-12 md:pl-[9.25rem] md:text-base"
                    />

                    <div className="absolute left-2 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
                      {hasDraftSearch ? (
                        <button
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={clearDraftSearch}
                          className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-all hover:bg-gray-200 hover:text-gray-700"
                          aria-label="مسح البحث"
                          title="مسح البحث"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      ) : null}
                      <button
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => applySearch()}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-green-500 px-4 text-sm font-bold text-white shadow-sm transition-all hover:bg-green-600"
                        aria-label="بحث"
                        title="بحث"
                      >
                        <Search className="h-4 w-4" />
                        بحث
                      </button>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {shouldShowSearchPanel ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="overflow-hidden border-t border-gray-100"
                      >
                        <div className="bg-white/88 px-3 pt-3 pb-2">
                          <div className="mb-2 flex items-center justify-between text-xs font-bold text-gray-500">
                            <span>{searchSuggestions.length > 0 ? `${searchSuggestions.length} اقتراحات` : "لا توجد نتائج مطابقة"}</span>
                            <span>لن تتحرك الخريطة حتى تضغط بحث</span>
                          </div>

                          {searchSuggestions.length > 0 ? (
                            <div className="max-h-72 space-y-1.5 overflow-y-auto pb-2">
                              {searchSuggestions.map((restaurant) => (
                                <button
                                  key={`suggestion-${restaurant.id}`}
                                  onMouseDown={(event) => {
                                    event.preventDefault();
                                    handleSuggestionSelect(restaurant);
                                  }}
                                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-right transition-all hover:bg-green-50"
                                >
                                  <img
                                    src={restaurant.image}
                                    alt={restaurant.name}
                                    className="h-14 w-14 shrink-0 rounded-xl object-cover"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="mb-1 flex items-center justify-between gap-2">
                                      <span className="line-clamp-1 text-sm font-bold text-gray-900">{restaurant.name}</span>
                                      <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] font-bold text-gray-600">
                                        {getTypeLabel(restaurant.type)}
                                      </span>
                                    </div>
                                    <p className="mb-1 line-clamp-1 text-xs text-gray-500">{restaurant.address}</p>
                                    <p className="line-clamp-1 text-xs font-medium text-green-700">{restaurant.offer}</p>
                                  </div>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div className="rounded-2xl bg-gray-50 px-4 py-5 text-center text-sm text-gray-500">
                              اكتب اسم مطعم أو مدينة أو نوع أكل مختلف.
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </motion.div>
              </div>

              <div className="w-full rounded-[24px] border border-white/45 bg-transparent p-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.08)] backdrop-blur-[2px]">
                <div className="flex gap-1.5 overflow-x-auto scrollbar-hide md:gap-2">
                  {filterTypes.map((filter) => {
                    const Icon = filter.icon;
                    const isSelected = selectedFilter === filter.id;
                    return (
                      <button
                        key={filter.id}
                        onClick={() => setSelectedFilter(filter.id)}
                        className={`flex min-w-fit items-center justify-center gap-1.5 rounded-full border px-3.5 py-2 whitespace-nowrap transition-all md:gap-2 md:px-4 md:py-2.5 ${
                          isSelected
                            ? "border-green-500 bg-green-50/95 text-green-700 shadow-sm"
                            : "border-white/70 bg-white/82 text-gray-700 hover:border-green-300"
                        }`}
                      >
                        <Icon className="h-4 w-4 md:h-5 md:w-5" />
                        <span className="text-[13px] font-bold md:text-[15px]">{filter.label}</span>
                      </button>
                    );
                  })}

                  <button
                    onClick={() => openMobilePanel("selected")}
                    className="inline-flex min-w-fit items-center justify-center gap-2 rounded-full border border-white/70 bg-white/82 px-4 py-2 text-sm font-bold text-gray-900 transition-all hover:border-green-300 hover:bg-white"
                  >
                    <MapPin className="h-4 w-4 text-green-600" />
                    المكان
                  </button>
                  <button
                    onClick={() => openMobilePanel("places")}
                    className="inline-flex min-w-fit items-center justify-center gap-2 rounded-full border border-white/70 bg-white/82 px-4 py-2 text-sm font-bold text-gray-900 transition-all hover:border-green-300 hover:bg-white"
                  >
                    <UtensilsCrossed className="h-4 w-4 text-green-600" />
                    الأماكن
                  </button>
                  <button
                    onClick={() => openMobilePanel("offers")}
                    className="inline-flex min-w-fit items-center justify-center gap-2 rounded-full border border-green-200 bg-green-50/92 px-4 py-2 text-sm font-bold text-green-700 transition-all hover:border-green-300 hover:bg-green-100"
                  >
                    <BadgePercent className="h-4 w-4" />
                    العروض
                  </button>
                  <button
                    onClick={handleNearestRestaurant}
                    disabled={isLocating}
                    className="inline-flex min-w-fit items-center justify-center gap-2 rounded-full border border-white/70 bg-white/82 px-4 py-2 text-sm font-bold text-gray-900 transition-all hover:border-green-300 hover:bg-white disabled:opacity-60"
                  >
                    <Crosshair className="h-4 w-4 text-green-600" />
                    {isLocating ? "جار تحديد موقعك..." : "أقرب مطعم"}
                  </button>
                  <button
                    onClick={handleNearestOffer}
                    disabled={isLocating}
                    className="inline-flex min-w-fit items-center justify-center gap-2 rounded-full border border-green-200 bg-green-50/92 px-4 py-2 text-sm font-bold text-green-700 transition-all hover:border-green-300 hover:bg-green-100 disabled:opacity-60"
                  >
                    <BadgePercent className="h-4 w-4" />
                    أقرب العروض
                  </button>
                </div>
              </div>
            </div>

            {mapError ? (
              <div className="pointer-events-auto absolute inset-x-3 top-full mt-2 rounded-2xl border border-red-200 bg-red-50/95 px-4 py-3 text-sm font-medium text-red-700 shadow-lg md:inset-x-auto md:w-[30rem]">
                {mapError}
              </div>
            ) : null}
          </div>

          {showSearchAreaPrompt ? (
            <div className="absolute inset-x-0 bottom-40 z-[650] flex justify-center px-4 md:bottom-6">
              <button
                onClick={handleSearchInArea}
                className="pointer-events-auto inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-gray-900 shadow-[0_14px_35px_rgba(15,23,42,0.18)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(15,23,42,0.2)]"
              >
                <Search className="h-4 w-4 text-green-600" />
                ابحث في هذه المنطقة
              </button>
            </div>
          ) : null}

          {routeSummary ? (
            <div className="absolute bottom-36 right-4 z-[650] rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-green-700 shadow-lg md:bottom-6 md:right-6">
              {routeSummary.distanceKm.toFixed(1)} كم • {Math.round(routeSummary.durationMin)} دقيقة
            </div>
          ) : null}

          <div className={`absolute right-4 z-[650] ${routeSummary ? "bottom-[8.2rem] md:bottom-24" : "bottom-24 md:bottom-6"}`}>
            <button
              onClick={handleCompassPress}
              className="pointer-events-auto relative flex h-12 w-12 items-center justify-center rounded-full border border-white/70 bg-white/95 shadow-[0_14px_30px_rgba(15,23,42,0.18)] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_36px_rgba(15,23,42,0.2)]"
              aria-label="تحديد موقعك وتشغيل البوصلة"
              title="تحديد موقعك وتشغيل البوصلة"
            >
              <span className="absolute top-1.5 text-[9px] font-black text-green-600">N</span>
              <Compass
                className="h-5 w-5 text-gray-900 transition-transform duration-300"
                style={{ transform: `rotate(${heading ?? 0}deg)` }}
              />
            </button>
          </div>

          <motion.aside
            className="absolute right-5 top-[182px] bottom-5 z-[620] hidden w-[430px] lg:flex"
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
          >
            <div className="flex h-full w-full flex-col overflow-hidden rounded-[30px] border border-white/70 bg-white/95 shadow-[0_24px_80px_rgba(15,23,42,0.16)] backdrop-blur-xl">
              <Tabs value={mobileTab} onValueChange={(value) => setMobileTab(value as "selected" | "offers" | "places")} className="flex h-full flex-col gap-0">
                <div className="border-b border-gray-100 p-4">
                  <TabsList className="grid h-auto w-full grid-cols-3 rounded-2xl border border-gray-200 bg-gray-50 p-1">
                    <TabsTrigger value="selected" className="rounded-xl py-2.5 data-[state=active]:bg-white data-[state=active]:text-green-700">
                      المحدد
                    </TabsTrigger>
                    <TabsTrigger value="offers" className="rounded-xl py-2.5 data-[state=active]:bg-white data-[state=active]:text-green-700">
                      العروض
                    </TabsTrigger>
                    <TabsTrigger value="places" className="rounded-xl py-2.5 data-[state=active]:bg-white data-[state=active]:text-green-700">
                      الأماكن
                    </TabsTrigger>
                  </TabsList>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  <TabsContent value="selected" className="mt-0">
                    {selectedRestaurantCard}
                  </TabsContent>
                  <TabsContent value="offers" className="mt-0">
                    {offersList}
                  </TabsContent>
                  <TabsContent value="places" className="mt-0">
                    {placesList}
                  </TabsContent>
                </div>
              </Tabs>
            </div>
          </motion.aside>

          <Drawer open={isMobileDrawerOpen} onOpenChange={setIsMobileDrawerOpen}>
            <DrawerContent className="max-h-[84vh] rounded-t-[28px] border-gray-200">
              <DrawerHeader className="pb-2 text-right">
                <DrawerTitle>استكشاف الخريطة</DrawerTitle>
                <DrawerDescription>
                  كل التفاصيل والعروض وقائمة الأماكن تظهر فوق الخريطة.
                </DrawerDescription>
              </DrawerHeader>

              <div className="overflow-y-auto px-4 pb-6">
                <Tabs value={mobileTab} onValueChange={(value) => setMobileTab(value as "selected" | "offers" | "places")}>
                  <TabsList className="mb-4 grid h-auto w-full grid-cols-3 rounded-2xl border border-gray-200 bg-gray-50 p-1">
                    <TabsTrigger value="selected" className="rounded-xl py-2.5 data-[state=active]:bg-white data-[state=active]:text-green-700">
                      المحدد
                    </TabsTrigger>
                    <TabsTrigger value="offers" className="rounded-xl py-2.5 data-[state=active]:bg-white data-[state=active]:text-green-700">
                      العروض
                    </TabsTrigger>
                    <TabsTrigger value="places" className="rounded-xl py-2.5 data-[state=active]:bg-white data-[state=active]:text-green-700">
                      الأماكن
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="selected" className="mt-0">
                    {selectedRestaurantCard}
                  </TabsContent>
                  <TabsContent value="offers" className="mt-0">
                    {offersList}
                  </TabsContent>
                  <TabsContent value="places" className="mt-0">
                    {placesList}
                  </TabsContent>
                </Tabs>
              </div>
            </DrawerContent>
          </Drawer>

        </div>
      </div>
    </div>
  );
}
