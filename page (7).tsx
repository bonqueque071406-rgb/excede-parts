"use client";

import { useState, useRef, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShoppingCart, Search, User, ChevronDown,
  LayoutDashboard, Package, ListOrdered, LogOut,
  Shield, Wrench,
} from "lucide-react";
import { useAuthStore } from "../../store/auth.store";
import { useCartStore } from "../../store/cart.store";
import { authApi } from "../../lib/api";
import toast from "react-hot-toast";
import { clsx } from "clsx";

export function Navbar() {
  const router = useRouter();
  const { user, isAuthenticated, logout, refreshToken, accessToken } = useAuthStore();
  const totalItems = useCartStore((s) => s.totalItems());
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/parts?q=${encodeURIComponent(query.trim())}`);
    }
  }

  async function handleLogout() {
    try {
      await authApi.logout({ refreshToken });
    } catch { /* ignore */ }
    logout();
    router.push("/auth/login");
    toast.success("Logged out");
  }

  return (
    <header className="sticky top-0 z-50 bg-steel-900 border-b border-steel-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-4">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <Wrench className="w-5 h-5 text-brand-400" />
          <span className="text-white font-semibold tracking-tight text-sm">
            Excede<span className="text-brand-400">Parts</span>
          </span>
        </Link>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-steel-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by part number, description, or manufacturer…"
              className={clsx(
                "w-full pl-9 pr-4 py-1.5 text-sm rounded",
                "bg-steel-800 border border-steel-700 text-white placeholder:text-steel-400",
                "focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent",
                "transition-colors"
              )}
            />
          </div>
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Cart */}
          <Link
            href="/cart"
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded text-sm text-steel-200 hover:text-white hover:bg-steel-800 transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-brand-500 text-[10px] font-semibold text-white">
                {totalItems > 9 ? "9+" : totalItems}
              </span>
            )}
          </Link>

          {/* User menu */}
          {isAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded text-sm text-steel-200 hover:text-white hover:bg-steel-800 transition-colors"
              >
                <User className="w-4 h-4" />
                <span className="hidden sm:inline max-w-[100px] truncate">
                  {user?.firstName}
                </span>
                <ChevronDown className={clsx("w-3 h-3 transition-transform", menuOpen && "rotate-180")} />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-1 w-52 rounded-lg bg-white shadow-lg border border-steel-100 py-1 z-50">
                  <div className="px-3 py-2 border-b border-steel-100">
                    <p className="text-xs font-medium text-steel-900">{user?.firstName} {user?.lastName}</p>
                    <p className="text-xs text-steel-500 truncate">{user?.email}</p>
                  </div>
                  <MenuItem href="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={() => setMenuOpen(false)} />
                  <MenuItem href="/parts"     icon={Package}         label="Parts Search" onClick={() => setMenuOpen(false)} />
                  <MenuItem href="/orders"    icon={ListOrdered}     label="My Orders" onClick={() => setMenuOpen(false)} />
                  {(user?.role === "admin" || user?.role === "warehouse") && (
                    <MenuItem href="/admin" icon={Shield} label="Admin Portal" onClick={() => setMenuOpen(false)} />
                  )}
                  <div className="border-t border-steel-100 mt-1 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-sm text-danger hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="px-3 py-1.5 rounded text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 transition-colors"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function MenuItem({
  href, icon: Icon, label, onClick,
}: {
  href: string; icon: any; label: string; onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2 px-3 py-1.5 text-sm text-steel-700 hover:bg-steel-50 transition-colors"
    >
      <Icon className="w-4 h-4 text-steel-400" />
      {label}
    </Link>
  );
}
