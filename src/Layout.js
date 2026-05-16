import { Outlet, useLocation } from "react-router-dom";
import BottomNav from "./components/BottomNav";

export default function Layout() {
  const location = useLocation();

  const showNavbarRoutes = [
    "/home",
    "/feed",
    "/dashboard",
    "/explore",
    "/community",
    "/profile",
  ];

  const showNavbar = showNavbarRoutes.includes(location.pathname);

  return (
    <>
      {/* 🔥 THIS IS REQUIRED */}
      <Outlet />

      {showNavbar && <BottomNav />}
      
    </>
  );
}