"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAssignmentStore } from "../store/assignment.store";
import { 
  Home, 
  Users, 
  FileText, 
  Sparkles, 
  BookOpen, 
  Settings, 
  School,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const assignments = useAssignmentStore((state) => state.assignments);
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "My Groups", href: "#", icon: Users },
    { label: "Assignments", href: "/", icon: FileText, badge: assignments.length || 0 },
    { label: "AI Teacher's Toolkit", href: "/create", icon: Sparkles, highlight: true },
    { label: "My Library", href: "#", icon: BookOpen },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full glass-panel border-r border-zinc-800/80 px-4 py-6 select-none">
      {/* Brand Logo Header */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center font-bold text-black shadow-lg shadow-orange-500/20">
          V
        </div>
        <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
          VedaAI
        </span>
      </div>

      {/* Toolkit Button Call-to-action */}
      <Link
        href="/create"
        className="flex items-center justify-center gap-2 w-full py-3 mb-6 rounded-xl bg-zinc-100 hover:bg-white text-black font-semibold text-sm transition-all duration-200 shadow-md shadow-white/5 active:scale-98"
      >
        <Sparkles className="w-4 h-4 fill-amber-500 text-amber-600" />
        <span>AI Teacher's Toolkit</span>
      </Link>

      {/* Main Nav Links */}
      <nav className="flex-1 space-y-1.5 px-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href && !item.highlight;
          
          return (
            <Link
              key={item.label}
              href={item.href}
              className={`flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-zinc-800/80 text-white font-semibold shadow-inner"
                  : "text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60"
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon className={`w-4 h-4 transition-colors ${
                  isActive ? "text-white" : "text-zinc-500 group-hover:text-zinc-300"
                }`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-orange-600/90 text-white animate-pulse">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile & Settings */}
      <div className="space-y-4 px-1">
        <Link
          href="#"
          className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/60 transition-all duration-200"
        >
          <Settings className="w-4 h-4 text-zinc-500" />
          <span>Settings</span>
        </Link>

        {/* School Profile Card */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-900/75 border border-zinc-800/65">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-zinc-700 to-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300">
            <School className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-zinc-200 truncate">Delhi Public School</h4>
            <p className="text-[10px] text-zinc-500 font-medium truncate">Bokaro Steel City</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Navbar Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 glass-panel border-b border-zinc-800/80 px-4 flex items-center justify-between z-40 select-none">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center font-bold text-black">
            V
          </div>
          <span className="text-lg font-bold text-white tracking-tight">VedaAI</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Desktop Sidebar Sidebar Container */}
      <aside className="hidden lg:block fixed top-0 bottom-0 left-0 w-64 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer Container */}
      <aside 
        className={`lg:hidden fixed top-0 bottom-0 left-0 w-64 z-50 transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
