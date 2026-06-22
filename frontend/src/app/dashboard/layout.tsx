"use client";

import React, { useEffect } from "react";
import Link from "next/navigation";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { Compass, Calendar, PlusCircle, Settings, LogOut, User, Loader2 } from "lucide-react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-[#020617] flex flex-col items-center justify-center text-slate-400 gap-3">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
        <span className="text-sm font-semibold tracking-wide uppercase">Initializing Workspace...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Prevents flashes during redirect
  }

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: Calendar },
    { label: "Create Trip", href: "/dashboard/create", icon: PlusCircle }
  ];

  return (
    <div className="w-full min-h-screen bg-[#020617] text-slate-100 flex flex-col md:flex-row">
      {/* SIDEBAR PANEL */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-900 bg-slate-950/60 flex flex-col justify-between shrink-0">
        <div className="p-4 space-y-8">
          
          {/* Logo Branding */}
          <div className="flex items-center gap-2 px-2 py-1">
            <Compass className="w-6 h-6 text-purple-500 animate-spin-slow" />
            <span className="font-heading font-black text-lg tracking-tight bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              TravelCopilot
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <button
                  key={item.href}
                  onClick={() => router.push(item.href)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-purple-600/10 border border-purple-500/20 text-purple-300 shadow-md"
                      : "text-slate-400 hover:text-slate-100 hover:bg-slate-900/60 border border-transparent"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer User Info */}
        <div className="p-4 border-t border-slate-900 bg-slate-950/80 space-y-4">
          <div className="flex items-center gap-3">
            {user?.picture ? (
              <img
                src={user.picture}
                alt="Profile Avatar"
                className="w-10 h-10 rounded-full border border-slate-800 bg-slate-900"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-850 flex items-center justify-center text-purple-400">
                <User className="w-5 h-5" />
              </div>
            )}
            <div className="overflow-hidden">
              <h4 className="text-xs sm:text-sm font-bold truncate text-slate-100">{user?.name || "Waseem Ahmed"}</h4>
              <p className="text-[10px] text-slate-500 truncate">{user?.email || "waseem@example.com"}</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center gap-2 justify-center px-3 py-2 border border-slate-850 hover:bg-rose-500/10 hover:text-rose-400 text-xs text-slate-400 font-semibold uppercase tracking-wider rounded-lg transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log Out
          </button>
        </div>
      </aside>

      {/* MAIN VIEW AREA */}
      <main className="flex-1 min-w-0 flex flex-col">
        {children}
      </main>
    </div>
  );
}
