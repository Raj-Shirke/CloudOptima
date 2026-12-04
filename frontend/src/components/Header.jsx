import { Menu, Globe, Cloud } from "lucide-react";

export default function Header({ onMenuClick }) {
  return (
    <header
      className="flex items-center justify-between
      border-b border-slate-800 bg-[#111827] px-6 py-4"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden"
          aria-label="Open navigation"
        >
          <Menu size={24} />
        </button>

        <Cloud className="text-blue-400" size={22} />

        <span className="hidden font-medium sm:block">
          AWS Management Platform
        </span>
      </div>

      <div
        className="flex items-center gap-2 rounded-lg
        border border-slate-700 px-3 py-2 text-sm
        text-slate-300"
      >
        <Globe size={16} />

        <span>Sydney</span>
      </div>
    </header>
  );
}
