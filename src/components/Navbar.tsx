"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  LogOut,
  User,
  Shield,
  Menu,
  X,
  Warehouse,
  LayoutDashboard,
} from "lucide-react";

interface NavbarProps {
  user: {
    id: number;
    email: string;
    name: string | null;
    role: string;
  } | null;
}

export default function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const homeLink = user?.role === "admin" ? "/admin" : "/user";

  return (
    <nav
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "border-slate-200 bg-white/90 shadow-sm backdrop-blur-md"
          : "border-transparent bg-white"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href={homeLink} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-600 text-white">
            <Warehouse size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight text-slate-900">
              Masters Paint & Hardware
            </h1>
            <p className="text-xs text-slate-500">Boards Inventory System</p>
          </div>
        </Link>

        <div className="hidden items-center gap-4 md:flex">
          {user && (
            <div className="flex items-center gap-3">
              <Link
                href={homeLink}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5">
                {user.role === "admin" ? (
                  <Shield size={14} className="text-amber-600" />
                ) : (
                  <User size={14} className="text-slate-500" />
                )}
                <span className="text-sm font-medium text-slate-700">
                  {user.name || user.email}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    user.role === "admin"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          )}
        </div>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 py-3 md:hidden">
          {user && (
            <div className="flex flex-col gap-3">
              <Link
                href={homeLink}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <LayoutDashboard size={15} />
                Dashboard
              </Link>
              <div className="flex items-center gap-2">
                {user.role === "admin" ? (
                  <Shield size={16} className="text-amber-600" />
                ) : (
                  <User size={16} className="text-slate-500" />
                )}
                <span className="text-sm font-medium text-slate-700">
                  {user.name || user.email}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    user.role === "admin"
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
