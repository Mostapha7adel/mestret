import { createBrowserRouter, Navigate, useLocation } from "react-router";
import { Root } from "./pages/Root";
import { Home } from "./pages/Home";
import { About } from "./pages/About";
import { Pricing } from "./pages/Pricing";
import { Support } from "./pages/Support";
import { JoinPartner } from "./pages/JoinPartner";
import { Restaurants } from "./pages/Restaurants";
import { MapPage } from "./pages/MapPage";
import { RestaurantDetail } from "./pages/RestaurantDetail";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Profile } from "./pages/Profile";
import { RestaurantProfile } from "./pages/RestaurantProfile";
import { NotFound } from "./pages/NotFound";
import { getStoredUser, hasStoredRestaurantSession } from "./lib/auth";

function ProtectedProfile() {
  const location = useLocation();

  if (!getStoredUser()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Profile />;
}

function ProtectedRestaurantProfile() {
  const location = useLocation();

  if (!hasStoredRestaurantSession()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <RestaurantProfile />;
}

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Home },
      { path: "about", Component: About },
      { path: "pricing", Component: Pricing },
      { path: "support", Component: Support },
      { path: "join-partner", Component: JoinPartner },
      { path: "restaurants", Component: Restaurants },
      { path: "map", Component: MapPage },
      { path: "restaurant/:id", Component: RestaurantDetail },
      { path: "*", Component: NotFound },
    ],
  },
  {
    path: "/login",
    Component: Login,
  },
  {
    path: "/register",
    Component: Register,
  },
  {
    path: "/profile",
    Component: Root,
    children: [{ index: true, Component: ProtectedProfile }],
  },
  {
    path: "/restaurant-profile",
    Component: Root,
    children: [{ index: true, Component: ProtectedRestaurantProfile }],
  },
]);
