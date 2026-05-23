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
  X,
  Plus,
  Bell,
} from "lucide-react";
import { useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const assignments = useAssignmentStore((state) => state.assignments);
  const [isOpen, setIsOpen] = useState(false);

  const assignmentCount = assignments.length || 0;

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "My Groups", href: "#", icon: Users },
    {
      label: "Assignments",
      href: "/",
      icon: FileText,
      badge: assignmentCount,
      match: (path: string) => path === "/" || path.startsWith("/assignment"),
    },
    { label: "AI Teacher's Toolkit", href: "/create", icon: Sparkles },
    { label: "My Library", href: "#", icon: BookOpen, libraryBadge: 32 },
  ];

  const bottomNavItems = [
    { label: "Home", href: "/", icon: Home },
    {
      label: "Assignments",
      href: "/",
      icon: FileText,
      active: pathname === "/" || pathname.startsWith("/assignment"),
    },
    { label: "Library", href: "#", icon: BookOpen },
    { label: "AI Toolkit", href: "/create", icon: Sparkles },
  ];

  const isNavActive = (item: (typeof navItems)[0]) => {
    if (item.match) return item.match(pathname);
    if (item.href === "#") return false;
    return pathname === item.href;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white px-4 py-5 select-none">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-1 mb-7">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center font-extrabold text-white text-sm shadow-md shadow-orange-500/25">
          V
        </div>
        <span className="text-lg font-bold tracking-tight text-zinc-900">VedaAI</span>
      </div>

      {/* Primary CTA */}
      <Link
        href="/create"
        onClick={() => setIsOpen(false)}
        className="flex items-center justify-center gap-2 w-full py-3 mb-7 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-zinc-900/15 ring-1 ring-orange-500/30 ring-offset-2 ring-offset-white active:scale-[0.98]"
      >
        <Plus className="w-4 h-4" />
        <span>Create Assignment</span>
      </Link>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 px-0.5">
        {navItems.map((item) => {
          const isActive = isNavActive(item);

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-zinc-100 text-zinc-900 font-semibold"
                  : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon
                  className={`w-[18px] h-[18px] transition-colors ${
                    isActive ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-600"
                  }`}
                />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`min-w-[1.375rem] h-[1.375rem] px-1.5 flex items-center justify-center text-[10px] font-bold rounded-full ${
                    isActive
                      ? "bg-orange-500 text-white"
                      : "bg-zinc-200 text-zinc-600"
                  }`}
                >
                  {item.badge}
                </span>
              )}
              {item.libraryBadge !== undefined && (
                <span className="min-w-[1.375rem] h-[1.375rem] px-1.5 flex items-center justify-center text-[10px] font-bold rounded-full bg-orange-500 text-white">
                  {item.libraryBadge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Settings + school profile */}
      <div className="space-y-2 pt-4 mt-2 border-t border-zinc-100">
        <Link
          href="#"
          onClick={() => setIsOpen(false)}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-all duration-200"
        >
          <Settings className="w-[18px] h-[18px] text-zinc-400" />
          <span>Settings</span>
        </Link>

        <div className="flex items-center gap-3 p-3 rounded-2xl bg-zinc-50 border border-zinc-100">
          <div className="w-9 h-9 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 shrink-0">
            <School className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-semibold text-zinc-800 truncate leading-tight">
              Delhi Public School
            </h4>
            <p className="text-[10px] text-zinc-500 font-medium truncate leading-tight mt-0.5">
              Bokaro Steel City
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-[4.25rem] bg-white/95 backdrop-blur-md border-b border-zinc-200/80 px-4 flex items-center justify-between z-40 select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center font-extrabold text-white text-xs">
            V
          </div>
          <span className="text-base font-bold text-zinc-900 tracking-tight">VedaAI</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="p-2 rounded-xl border border-zinc-200 bg-white text-zinc-500 hover:text-zinc-900 hover:border-zinc-300 transition-all relative"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-orange-500" />
          </button>

          <div className="w-8 h-8 rounded-full bg-zinc-200 border border-zinc-200 flex items-center justify-center text-[10px] font-bold text-zinc-600">
            JD
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl border border-zinc-200 bg-white text-zinc-600 hover:text-zinc-900 hover:border-zinc-300 transition-all"
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile drawer overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-zinc-900/20 backdrop-blur-[2px] z-40"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Desktop floating sidebar */}
      <aside className="hidden lg:block fixed top-6 left-6 bottom-6 w-[17rem] z-30 rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_12px_32px_-8px_rgba(0,0,0,0.08)] overflow-hidden">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      <aside
        className={`lg:hidden fixed top-0 bottom-0 left-0 w-[17rem] z-50 rounded-r-2xl border-r border-zinc-200/80 bg-white shadow-2xl transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile bottom navigation */}
      <nav className="lg:hidden fixed bottom-4 left-4 right-4 z-40">
        <div className="flex items-center justify-around px-2 py-2.5 rounded-2xl bg-zinc-900 shadow-xl shadow-zinc-900/20">
          {bottomNavItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl transition-colors ${
                item.active ? "text-white" : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <item.icon
                className={`w-5 h-5 ${item.active ? "text-orange-400" : "text-zinc-500"}`}
              />
              <span className={`text-[9px] font-semibold tracking-wide ${item.active ? "" : "text-zinc-500"}`}>
                {item.label}
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
