import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./BottomNav.css";

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { path: "/home", icon: "🏠" },
    { path: "/feed", icon: "🎬" },
    { path: "/dashboard", icon: "📂"},
    { path: "/explore", icon: "🧭" },
    { path: "/community", icon: "👥" },
    { path: "/profile", icon: "👤" },
  
  ];

  return (
    <div className="bottom-nav">
      {tabs.map((tab, i) => (
        <button
          key={i}
          className={location.pathname === tab.path ? "active" : ""}

          onClick={() => navigate(tab.path)}

          onDoubleClick={() => {
            if (tab.path === "/feed") {

              // 🔥 FORCE FEED REFRESH
              window.dispatchEvent(
                new Event("refresh-feed")
              );

              navigate("/feed");
            }
          }}
        >
          <span>{tab.icon}</span>
        </button>
      ))}
    </div>
  );
}