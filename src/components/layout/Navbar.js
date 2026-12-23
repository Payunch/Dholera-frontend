"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Languages, Sun, Moon, AlignLeft, Phone, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { SplitLogo } from "@/components/common/DynamicImages";
import { useLanguage } from "@/providers/LanguageProvider";
import { SidebarDrawer } from "@/components/layout/SidebarDrawer";
import { USER_TOKEN_STORAGE_KEY } from "@/lib/api";

function subscribeUserAuth(callback) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", callback);
  window.addEventListener("dholera-user-auth-changed", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("dholera-user-auth-changed", callback);
  };
}

function getUserAuthSnapshot() {
  if (typeof window === "undefined") return false;
  try {
    return Boolean(window.localStorage.getItem(USER_TOKEN_STORAGE_KEY));
  } catch {
    return false;
  }
}

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang, t, theme, toggleTheme } = useLanguage();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const [isLangOpen, setIsLangOpen] = React.useState(false);
  const [isInsightsOpen, setIsInsightsOpen] = React.useState(false);
  const hasUserToken = React.useSyncExternalStore(
    subscribeUserAuth,
    getUserAuthSnapshot,
    () => false
  );

  const primaryNavItems = [
    { label: t('nav_home') || 'Home', href: '/' },
    { label: t('nav_projects') || 'Projects', href: '/projects' },
    { label: t('nav_tp_maps') || 'Maps', href: '/tp-maps' },
    { label: t('nav_pdf') || 'Documents', href: '/pdf?trigger=true' },
    { label: t('nav_portals') || 'Portals', href: '/portals' },
    { label: t('nav_blogs') || 'Blogs', href: '/blogs' },
    { label: t('nav_about') || 'About Us', href: '/about-us' },
  ];

  const intelligenceItems = [
    { label: t('nav_investment_guide') || 'Investment Guide', href: '/investment-guide', desc: 'ROI & acquisition playbook' },
    { label: t('nav_airport') || 'Airport Corridor', href: '/airport', desc: 'Dholera Int’l Airport progress' },
    { label: t('nav_infrastructure') || 'Smart Infrastructure', href: '/infrastructure', desc: 'Plug-and-play ducts & solar park' },
    { label: 'Clearance Engine', href: '/clearance-engine', desc: 'Verify plot survey & RERA clearance' },
  ];

  const mobileQuickItems = [
    { label: t('nav_home') || 'Home', href: '/' },
    { label: t('nav_projects') || 'Projects', href: '/projects' },
    { label: t('nav_tp_maps') || 'Maps', href: '/tp-maps' },
    { label: t('nav_blogs') || 'Blogs', href: '/blogs' },
    { label: t('nav_about') || 'About Us', href: '/about-us' },
  ];

  const languages = [
    { code: "en", label: "English" },
    { code: "hi", label: "हिन्दी" },
    { code: "gu", label: "ગુજરાતી" },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);
  const toggleLang = () => setIsLangOpen(!isLangOpen);

  const normalizedPathname = pathname.replace(/^\/(hi|gu)(?=\/|$)/, '') || '/';

  const isItemActive = (href) => {
    if (href === "/") return normalizedPathname === "/";
    const basePath = href.split('?')[0];
    return normalizedPathname.startsWith(basePath);
  };

  return (
    <>
      {/* Top Direct Call & Free Site Visit Urgency Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 text-white text-[10.5px] sm:text-xs font-black uppercase tracking-wider py-1.5 px-3 text-center flex items-center justify-center gap-2 sm:gap-4 shadow-sm z-[160] relative">
        <span className="flex h-2 w-2 relative shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
        </span>
        <span className="truncate">
          Free Guided Dholera Site Visit Cabs from Ahmedabad &bull; Collector NA Clear Plots
        </span>
        <a
          href="tel:+918200448270"
          className="underline font-black hover:text-slate-900 shrink-0 ml-1 inline-flex items-center gap-1"
        >
          <Phone className="h-3 w-3 fill-current" />
          Call +91 82004 48270
        </a>
        <a
          href="tel:+919265496846"
          className="underline font-black hover:text-slate-900 shrink-0 inline-flex items-center gap-1"
        >
          <span className="hidden sm:inline">/</span> +91 92654 96846
        </a>
      </div>

      <header className="sticky top-0 z-[150] w-full border-b border-slate-100 bg-white/95 dark:bg-slate-950/95 dark:border-slate-800 backdrop-blur-md transition-colors shadow-sm">
        <div className="w-full max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-5 xl:px-6 py-2.5">
          <div className="flex w-full items-center justify-between gap-1.5 sm:gap-2 lg:gap-2.5 xl:gap-4">
            
            {/* LEFT SIDE (Constant): Menu Icon + Logo */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                onClick={toggleSidebar}
                className="flex h-10 w-10 xl:h-11 xl:w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 hover:border-orange-500 hover:text-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] transition-all shadow-sm group"
                title="Open Side Menu"
                aria-label="Side menu"
                aria-expanded={isSidebarOpen}
              >
                <AlignLeft className="h-4 w-4 sm:h-5 sm:w-5 transition-transform group-hover:scale-110" />
              </button>

              <Link href="/" className="flex items-center shrink-0">
                <div className="hidden xl:block">
                  <SplitLogo height={42} isFull />
                </div>
                <div className="hidden md:block xl:hidden">
                  <SplitLogo height={34} isFull />
                </div>
                <div className="block md:hidden">
                  <SplitLogo height={30} isFull />
                </div>
              </Link>
            </div>

            {/* MIDDLE SECTION: Single-row Clean Navigation with Intelligence Dropdown */}
            <div className="hidden lg:flex flex-1 items-center justify-center min-w-0 px-1 xl:px-2">
              <nav aria-label="Primary navigation" className="flex flex-nowrap items-center justify-center gap-0.5 xl:gap-1.5 2xl:gap-2 font-display">
                {primaryNavItems.slice(0, 5).map((item) => {
                  const active = isItemActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "px-1.5 xl:px-2 py-1 rounded-lg text-[10px] xl:text-xs font-black uppercase tracking-normal xl:tracking-wider transition-all whitespace-nowrap shrink-0",
                        active
                          ? "text-orange-600 dark:text-orange-500 bg-orange-50 dark:bg-orange-950/30"
                          : "text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-slate-50 dark:hover:bg-slate-900"
                      )}
                      title={item.label}
                    >
                      {item.label}
                    </Link>
                  );
                })}

                {/* Intelligence Dropdown */}
                <div
                  className="relative shrink-0"
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setIsInsightsOpen(false);
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isInsightsOpen}
                    onClick={() => setIsInsightsOpen((prev) => !prev)}
                    className={cn(
                      "flex items-center gap-0.5 xl:gap-1 px-1.5 xl:px-2 py-1 rounded-lg text-[10px] xl:text-xs font-black uppercase tracking-normal xl:tracking-wider transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]",
                      intelligenceItems.some((i) => isItemActive(i.href))
                        ? "text-orange-600 dark:text-orange-500 bg-orange-50 dark:bg-orange-950/30"
                        : "text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-slate-50 dark:hover:bg-slate-900"
                    )}
                  >
                    <span>Intelligence</span>
                    <ChevronDown className={cn("h-3 w-3 transition-transform", isInsightsOpen && "rotate-180")} />
                  </button>

                  {isInsightsOpen && (
                    <div className="absolute left-1/2 -translate-x-1/2 mt-1 w-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 shadow-2xl animate-in fade-in zoom-in-95 z-[200]">
                      {intelligenceItems.map((item) => {
                        const active = isItemActive(item.href);
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setIsInsightsOpen(false)}
                            className={cn(
                              "block px-3 py-2 rounded-xl transition-all text-left",
                              active
                                ? "bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400"
                                : "hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-800 dark:text-slate-200"
                            )}
                          >
                            <div className="text-[11px] font-black uppercase tracking-wider">{item.label}</div>
                            <div className="text-[9px] font-medium text-slate-500 dark:text-slate-400 leading-tight">{item.desc}</div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                {primaryNavItems.slice(5).map((item) => {
                  const active = isItemActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "px-1.5 xl:px-2 py-1 rounded-lg text-[10px] xl:text-xs font-black uppercase tracking-normal xl:tracking-wider transition-all whitespace-nowrap shrink-0",
                        active
                          ? "text-orange-600 dark:text-orange-500 bg-orange-50 dark:bg-orange-950/30"
                          : "text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-slate-50 dark:hover:bg-slate-900"
                      )}
                      title={item.label}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* RIGHT SIDE (Constant): Mode Select + Language + Contact Us */}
            <div className="flex items-center justify-end gap-1 sm:gap-1.5 shrink-0">
              {/* Mode Select (Theme Toggle) */}
              <button
                onClick={toggleTheme}
                className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-800 hover:border-orange-600 transition-all group shadow-sm"
                title="Toggle Theme"
                aria-label="Toggle color theme"
              >
                {theme === 'light' ? <Sun className="h-4 w-4 text-orange-500" /> : <Moon className="h-4 w-4 text-amber-400" />}
              </button>

              {/* Language Select */}
              <div className="relative shrink-0">
                <button
                  onClick={toggleLang}
                  className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-xl bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/50 text-orange-600 font-black transition-all hover:bg-orange-100"
                  aria-label="Select language"
                >
                  <Languages className="h-3.5 w-3.5" />
                  <span className="text-[10px] uppercase font-black">{lang}</span>
                  <ChevronDown className={cn("h-3 w-3 transition-transform", isLangOpen && "rotate-180")} />
                </button>
                {isLangOpen && (
                  <div className="absolute right-0 mt-3 w-36 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-2 shadow-2xl animate-in fade-in zoom-in-95 z-[200]">
                    {languages.map((l) => {
                      let currentPath = pathname;
                      if (currentPath.startsWith('/hi/') || currentPath === '/hi') {
                        currentPath = currentPath.replace(/^\/hi/, '') || '/';
                      } else if (currentPath.startsWith('/gu/') || currentPath === '/gu') {
                        currentPath = currentPath.replace(/^\/gu/, '') || '/';
                      }
                      const localizedPath = l.code === 'en' ? currentPath : `/${l.code}${currentPath === '/' ? '' : currentPath}`;

                      return (
                        <Link
                          key={l.code}
                          href={localizedPath}
                          onClick={() => {
                            setLang(l.code);
                            setIsLangOpen(false);
                          }}
                          className={cn(
                            "block w-full rounded-lg px-3 py-1.5 text-left text-[10px] font-black uppercase tracking-widest transition-colors",
                            lang === l.code ? "bg-orange-600 text-white" : "text-slate-600 dark:text-slate-400 hover:bg-orange-50 dark:hover:bg-slate-800 hover:text-orange-600"
                          )}
                        >
                          {l.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Direct Call Button (2xl+ to prevent xl navbar crowding; number is always in top banner) */}
              <a
                href="tel:+918200448270"
                className="hidden 2xl:inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 text-white text-[9.5px] font-black uppercase tracking-wider transition-all shadow-md shadow-emerald-600/20 shrink-0"
                aria-label="Call Land Advisor"
              >
                <Phone className="h-3 w-3 fill-current" />
                <span>+91 82004 48270</span>
              </a>

              {/* Investor Portal / My Account */}
              <Link
                href="/account"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 xl:px-3 py-1.5 text-[9px] md:text-[9.5px] font-black uppercase tracking-wider transition-all shrink-0 border",
                  isItemActive("/account")
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:border-orange-500 hover:text-orange-600 dark:hover:text-orange-400"
                )}
              >
                <UserCheck className="h-3 w-3 text-orange-600 dark:text-orange-400" />
                <span className="hidden xl:inline">{hasUserToken ? "My Account" : "Investor Portal"}</span>
                <span className="xl:hidden">{hasUserToken ? "Account" : "Portal"}</span>
              </Link>

              {/* Contact Us */}
              <Link
                href="/contact"
                className="hidden sm:inline-flex rounded-full bg-orange-600 hover:bg-orange-500 px-2.5 xl:px-3.5 py-1.5 text-white text-[9px] md:text-[9.5px] font-black uppercase tracking-wider transition-all shadow-md shadow-orange-600/10 shrink-0 whitespace-nowrap"
              >
                {t('nav_contact')}
              </Link>
            </div>

          </div>

          {/* MOBILE NAVIGATION BAR (< lg): Single-row quick links including About Us */}
          <nav
            aria-label="Mobile navigation"
            className="lg:hidden mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-1 font-display overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {mobileQuickItems.map((item) => {
              const active = isItemActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wide whitespace-nowrap shrink-0 transition-all",
                    active
                      ? "text-orange-600 dark:text-orange-500 bg-orange-50 dark:bg-orange-950/30"
                      : "text-slate-700 dark:text-slate-200 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-slate-50 dark:hover:bg-slate-900"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Side Menu Drawer Component (Matching Flutter SideMenu) */}
      <SidebarDrawer
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />
    </>
  );
}
