"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Users,
  FileText,
  MessageSquare,
  TrendingUp,
  Mail,
  Database,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Loader2,
  Sun,
  Moon,
} from "lucide-react";
import { apiClient } from "@/lib/api";
import { fetchCsrfToken, clearCsrfCache } from "@/utils/csrf";
import { useLanguage } from "@/providers/LanguageProvider";
import { cn } from "@/lib/utils";

const MENU_ITEMS = [
  { name: "Leads CRM", path: "/admin/leads", icon: Users },
  { name: "Updates & Blogs", path: "/admin/blogs", icon: FileText },
  { name: "Moderation", path: "/admin/comments", icon: MessageSquare },
  { name: "Insights & A/B", path: "/admin/insights", icon: TrendingUp },
  { name: "Mail Automation", path: "/admin/mail", icon: Mail },
  { name: "Database", path: "/admin/database", icon: Database },
  { name: "System Ops", path: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const pathname = usePathname();
  const { theme, toggleTheme } = useLanguage();

  // Login route renders standalone without terminal chrome
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const activeItem = MENU_ITEMS.find((item) => pathname?.startsWith(item.path));

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      const csrf = await fetchCsrfToken();
      await apiClient.post(
        "/auth/logout",
        {},
        {
          headers: csrf ? { "X-CSRF-Token": csrf } : {},
        }
      );
    } catch (err) {
      console.error("Admin logout error:", err);
    } finally {
      clearCsrfCache();
      window.location.href = "/admin/login";
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Operations Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-slate-900 border-r border-slate-800 transition-all duration-300 lg:static",
          sidebarOpen ? "w-64" : "w-20",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800 bg-slate-950/90 shrink-0">
          <Link href="/admin/leads" className="flex items-center gap-2.5 min-w-0">
            <div className="h-9 w-9 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-lg shadow-orange-600/30 shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            {sidebarOpen && (
              <div className="truncate">
                <span className="block font-black text-sm tracking-wider uppercase text-white">
                  Dholera <span className="text-orange-500">Ops</span>
                </span>
                <span className="block text-[9px] font-bold uppercase tracking-widest text-slate-400">
                  Admin Terminal
                </span>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen((prev) => !prev)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-2.5 space-y-1.5 overflow-y-auto">
          {MENU_ITEMS.map((item) => {
            const isActive = pathname?.startsWith(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setMobileMenuOpen(false)}
                title={item.name}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-3 rounded-xl transition-all text-xs font-black uppercase tracking-wider",
                  isActive
                    ? "bg-orange-600 text-white shadow-lg shadow-orange-600/25"
                    : "text-slate-400 hover:bg-slate-800/80 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {sidebarOpen && <span className="truncate">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-slate-800 space-y-1.5 shrink-0 bg-slate-950/60">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            title="View Public Site"
          >
            <ExternalLink className="h-4 w-4 shrink-0 text-amber-400" />
            {sidebarOpen && <span className="truncate">View Public Site</span>}
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-red-400 hover:bg-red-950/40 hover:text-red-300 transition-colors disabled:opacity-50"
            title="Sign Out"
          >
            {loggingOut ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <LogOut className="h-4 w-4 shrink-0" />}
            {sidebarOpen && <span className="truncate">{loggingOut ? "Signing Out..." : "Logout"}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        {/* Top Operations Bar */}
        <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 sm:px-8 shrink-0 text-white shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-800 text-slate-200 hover:text-white"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                <h1 className="text-sm sm:text-base font-black uppercase tracking-wider text-white truncate">
                  {activeItem?.name || "Operations Terminal"}
                </h1>
              </div>
              <p className="hidden sm:block text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Dholera Master Control &bull; Restricted Admin Environment
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:border-orange-500 transition-colors"
              aria-label="Toggle color theme"
              title="Toggle Theme"
            >
              {theme === "light" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-amber-400" />}
            </button>

            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-slate-200 hover:border-orange-500 transition-colors"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3 text-orange-400" />
            </Link>

            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
              <div className="hidden md:block text-right">
                <span className="block text-xs font-black uppercase tracking-wider text-white">
                  Administrator
                </span>
                <span className="block text-[9px] font-bold uppercase tracking-widest text-orange-400">
                  Role: Admin
                </span>
              </div>
              <div className="w-9 h-9 rounded-xl bg-orange-600/20 border border-orange-500/40 flex items-center justify-center text-orange-400 font-black text-xs">
                AD
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 dark:bg-slate-950 p-4 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
