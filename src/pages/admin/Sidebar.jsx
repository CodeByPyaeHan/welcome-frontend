import React from "react";
import { Link, useLocation } from "react-router-dom";
import { isAdmin } from "../../auth/role";
import { useAuth } from "../../auth/useAuth";
import { useEventStatus } from "../../context/EventStatusContext";
import {
  Calendar,
  Trophy,
  Vote,
  BarChart3,
} from "lucide-react";
import { LuUsers, LuUserPlus } from "react-icons/lu";
const adminMenuItems = [
  { id: "event", label: "Event", icon: Calendar, path: "/admin/event" },
  { id: "title", label: "Title", icon: Trophy, path: "/admin/title" },
  {
    id: "contestants",
    label: "Selection Contestants",
    icon: Vote,
    path: "/admin/contestants",
  },
  { id: "users", label: "Users", icon: LuUsers, path: "/admin/users" },
  { id: "guests", label: "Guests", icon: LuUserPlus, path: "/admin/guests" },
  { id: "result", label: "Result", icon: BarChart3, path: "/admin/result" },
];
const subAdminMenuItems = [
  { id: "users", label: "Users", icon: LuUsers, path: "/admin/users" },
  { id: "guests", label: "Guests", icon: LuUserPlus, path: "/admin/guests" },
];

export default function Sidebar() {
  const { user } = useAuth();
  const { yearLabel } = useEventStatus();
  const location = useLocation();

  return (
    <div className="h-screen bg-gradient-to-b from-emerald-600 to-emerald-700 w-65 shadow-2xl text-white flex flex-col border-r border-sidebar-border">
      {/* Logo/Header */}
      <Link to="/user" className="p-6 border-b border-sidebar-border">
        <h2 className="text-3xl text-white font-bold text-sidebar-primary">
          Fresher Voting
        </h2>
        <p className="text-sm text-sidebar-foreground/70 mt-1">
          Admin Dashboard
        </p>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {isAdmin(user)
          ? adminMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname == item.path;

              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`w-full flex items-center gap-3 px-4  py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-gray-100 text-emerald-700 shadow-lg shadow-emerald-900/20"
                      : "text-emerald-50 hover:bg-white/20"
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="opacity-80 truncate">{item.label}</span>
                </Link>
              );
            })
          : subAdminMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname == item.path;

              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`w-full flex items-center gap-3 px-4  py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? "bg-gray-100 text-emerald-700 shadow-lg shadow-emerald-900/20"
                      : "text-emerald-50 hover:bg-white/20"
                  }`}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  <span className="opacity-80 truncate">{item.label}</span>
                </Link>
              );
            })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border">
        <div className="text-xs text-sidebar-foreground/50">
          <p>Admin Panel v1.0</p>
          <p className="mt-1">© {yearLabel} Fresher Welcome</p>
        </div>
      </div>
    </div>
  );
}
