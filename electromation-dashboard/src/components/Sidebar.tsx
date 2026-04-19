import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Bell,
  Settings,
  Plus,
  BarChart2,
  Clock,
  Code,
} from "lucide-react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import type { RootState } from "../store/store";

const NAV = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Bell, label: "Notifications", path: "/notifications" },
  { icon: Clock, label: "Automations", path: "/automations" },
  { icon: Settings, label: "Settings", path: "/settings" },
  { icon: BarChart2, label: "Statistics", path: "/device/statistics" },
  {
    icon: Code,
    label: "Developer Docs Portal",
    path: "/developer",
    external: true,
  },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  const user = useSelector((s: RootState) => s.auth.user);
  const unreadCount = useSelector(
    (s: RootState) => s.notifications.items.filter((n) => !n.is_read).length,
  );
  const initials = user
    ? (user.firstname[0] + (user.lastname?.[0] ?? "")).toUpperCase()
    : "?";

  function isActive(path: string) {
    if (path === "/")
      return (
        pathname === "/" ||
        pathname.startsWith("/device") ||
        pathname.startsWith("/profile")
      );
    return pathname.startsWith(path);
  }

  return (
    <aside className="hidden md:flex flex-col w-64 min-h-screen bg-white border-r border-gray-100 fixed left-0 top-0 z-50 shadow-sm">
      {/* Brand */}
      <div className="px-6 pt-7 pb-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#2e5bf0] rounded-2xl flex items-center justify-center shadow-[0_4px_12px_rgba(46,91,240,0.35)]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
            >
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
            </svg>
          </div>
          <div>
            <p className="font-bold text-gray-900 text-[0.9375rem] leading-tight">
              Electromation
            </p>
            <p className="text-[0.6875rem] text-gray-400 font-medium tracking-wide">
              Smart Home Hub
            </p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-4 py-5 flex flex-col gap-1">
        {NAV.map(({ icon: Icon, label, path, external }) =>
          external ? (
            <a
              key={path}
              href={path}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 rounded-2xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-all duration-200"
            >
              <span className="relative z-10 flex-shrink-0">
                <Icon size={19} strokeWidth={2} />
              </span>
              <span className="text-sm font-semibold relative z-10">
                {label}
              </span>
            </a>
          ) : (
            <Link
              key={path}
              to={path}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 relative ${
                isActive(path)
                  ? "bg-[#2e5bf0] text-white shadow-[0_4px_14px_rgba(46,91,240,0.3)]"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              }`}
            >
              {isActive(path) && (
                <motion.div
                  layoutId="sidebar-pill"
                  className="absolute inset-0 bg-[#2e5bf0] rounded-2xl"
                  transition={{ type: "spring", stiffness: 380, damping: 34 }}
                />
              )}
              <span className="relative z-10 flex-shrink-0">
                <Icon size={19} strokeWidth={isActive(path) ? 2.5 : 2} />
                {/* Unread badge on Notifications */}
                {path === "/notifications" && unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[15px] h-[15px] bg-red-500 rounded-full text-white text-[0.475rem] font-bold flex items-center justify-center px-0.5 leading-none">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </span>
              <span className="text-sm font-semibold relative z-10">
                {label}
              </span>
            </Link>
          ),
        )}

        {/* Add Device CTA */}
        <Link
          to="/add"
          className={`flex items-center gap-3 px-4 py-3 rounded-2xl mt-2 border-2 border-dashed transition-all duration-200 ${
            pathname.startsWith("/add")
              ? "border-[#2e5bf0] bg-blue-50 text-[#2e5bf0]"
              : "border-gray-200 text-gray-400 hover:border-[#2e5bf0] hover:text-[#2e5bf0] hover:bg-blue-50"
          }`}
        >
          <Plus size={19} strokeWidth={2} className="flex-shrink-0" />
          <span className="text-sm font-semibold">Add Device</span>
        </Link>
      </nav>

      {/* User */}
      <div className="px-5 py-5 border-t border-gray-100">
        <Link
          to="/profile"
          className="flex items-center gap-3 p-2 rounded-2xl hover:bg-gray-50 transition-colors"
        >
          <div className="w-9 h-9 bg-[#93c5fd] rounded-full flex items-center justify-center text-blue-800 font-bold text-sm flex-shrink-0">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-[0.8125rem] font-semibold text-gray-900 truncate">
              {user
                ? `${user.firstname} ${user.lastname ?? ""}`.trim()
                : "Guest"}
            </p>
            <p className="text-[0.6875rem] text-gray-400 font-medium">
              Smart Home
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
