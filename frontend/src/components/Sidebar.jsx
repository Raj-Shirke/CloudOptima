import { NavLink } from "react-router-dom";
import { Zap } from "lucide-react";

import {
  Cloud,
  LayoutDashboard,
  Server,
  Wallet,
  Lightbulb,
  TrendingUp,
  Settings,
  BarChart3,
  Database,
  X,
} from "lucide-react";

const menuItems = [
  {
    name: "Overview",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Resources",
    path: "/resources",
    icon: Server,
  },
  {
    name: "Cost Analysis",
    path: "/costs",
    icon: Wallet,
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: BarChart3,
  },
  {
    name: "Recommendations",
    path: "/recommendations",
    icon: Lightbulb,
  },
  {
    name: "Database",
    path: "/database",
    icon: Database,
  },
  {
    name: "Forecasting",
    path: "/forecasting",
    icon: TrendingUp,
  },
  {
    name: "Automation",
    path: "/automation",
    icon: Zap,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64
          border-r border-slate-800 bg-[#111827]
          transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          lg:translate-x-0`}
      >
        <div className="flex items-center gap-3 p-6">
          <Cloud size={32} className="text-blue-400" />

          <div>
            <h1 className="text-xl font-bold">CloudOptima</h1>

            <p className="text-xs text-slate-400">AWS Cost Intelligence</p>
          </div>

          <button
            onClick={onClose}
            className="ml-auto lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <p
          className="px-6 pb-3 text-xs font-semibold
          tracking-widest text-slate-500"
        >
          WORKSPACE
        </p>

        <nav className="space-y-2 px-3">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg
                   px-4 py-3 text-sm transition-colors
                   ${
                     isActive
                       ? "bg-blue-600/20 text-blue-400"
                       : "text-slate-400 hover:bg-slate-800"
                   }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div
          className="absolute bottom-0 w-full
          border-t border-slate-800 p-5"
        >
          <p className="text-sm text-slate-400">CloudOptima v1.0</p>

          <p className="mt-1 text-xs text-slate-500">Development environment</p>
        </div>
      </aside>
    </>
  );
}
