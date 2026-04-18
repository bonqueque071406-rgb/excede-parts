"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  Package, ListOrdered, Clock, ArrowRight,
  AlertCircle, RefreshCw, Star,
} from "lucide-react";
import { ordersApi, listsApi } from "../../lib/api";
import { useAuthStore } from "../../store/auth.store";
import { useCartStore } from "../../store/cart.store";
import { Skeleton } from "../../components/ui/Skeleton";
import toast from "react-hot-toast";
import { clsx } from "clsx";

const STATUS_STYLES: Record<string, string> = {
  submitted:  "bg-blue-50 text-blue-700",
  processing: "bg-amber-50 text-warning",
  ready:      "bg-green-50 text-success",
  delivered:  "bg-steel-100 text-steel-500",
  cancelled:  "bg-red-50 text-danger",
};

export default function DashboardPage() {
  const { user } = useAuthStore();
  const addItem  = useCartStore((s) => s.addItem);

  const { data: ordersData, isLoading: loadingOrders } = useQuery({
    queryKey: ["orders-recent"],
    queryFn:  () => ordersApi.list({ limit: 5 }),
  });

  const { data: listsData } = useQuery({
    queryKey: ["saved-lists"],
    queryFn:  listsApi.list,
  });

  async function handleReorder(orderId: string) {
    try {
      const { items } = await ordersApi.reorder(orderId);
      items.forEach((item: any) =>
        addItem({
          partId:      item.partNumber,
          partNumber:  item.partNumber,
          description: item.description ?? item.partNumber,
          quantity:    item.quantity,
          unitPrice:   parseFloat(item.unitPrice),
          listPrice:   parseFloat(item.unitPrice),
        })
      );
      toast.success(`${items.length} item(s) added to cart`);
    } catch {
      toast.error("Failed to load order items");
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-steel-900">
          Welcome back, {user?.firstName}
        </h1>
        {user?.excedeCustomerId ? (
          <p className="text-sm text-steel-500 mt-1">
            Account #{user.excedeCustomerId} · Tier: <span className="font-medium text-steel-700">{user.customerTier}</span>
          </p>
        ) : (
          <div className="mt-2 flex items-center gap-2 p-3 bg-amber-50 border border-amber-100 rounded-lg max-w-md">
            <AlertCircle className="w-4 h-4 text-warning shrink-0" />
            <p className="text-sm text-steel-700">
              <Link href="/dashboard/link-account" className="font-medium text-brand-600 hover:underline">
                Link your Excede account
              </Link>{" "}
              to see your pricing.
            </p>
          </div>
        )}
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        {[
          { href: "/parts",    icon: Package,     label: "Search parts",  color: "text-brand-600 bg-brand-50" },
          { href: "/orders",   icon: ListOrdered, label: "Order history", color: "text-steel-600 bg-steel-100" },
          { href: "/lists",    icon: Star,        label: "Saved lists",   color: "text-amber-600 bg-amber-50" },
          { href: "/orders?status=processing", icon: Clock, label: "In progress", color: "text-success bg-green-50" },
        ].map(({ href, icon: Icon, label, color }) => (
          <Link
            key={href}
            href={href}
            className="flex items-center gap-3 p-4 bg-white rounded-lg border border-steel-100 hover:border-brand-200 hover:shadow-card transition-all"
          >
            <span className={clsx("p-2 rounded-lg", color)}>
              <Icon className="w-5 h-5" />
            </span>
            <span className="text-sm font-medium text-steel-800">{label}</span>
            <ArrowRight className="w-4 h-4 text-steel-300 ml-auto" />
          </Link>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="md:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-steel-900">Recent orders</h2>
            <Link href="/orders" className="text-xs text-brand-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="space-y-2">
            {loadingOrders
              ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 rounded" />)
              : ordersData?.data?.map((order: any) => (
                <div
                  key={order.id}
                  className="flex items-center gap-4 px-4 py-3 bg-white rounded-lg border border-steel-100 hover:border-brand-100 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-steel-900">{order.order_number}</span>
                      <span className={clsx("text-xs px-2 py-0.5 rounded-full font-medium", STATUS_STYLES[order.status] ?? "bg-steel-100 text-steel-500")}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs text-steel-400 mt-0.5">
                      {new Date(order.created_at).toLocaleDateString()} · ${parseFloat(order.total ?? 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/orders/${order.id}`}
                      className="text-xs text-brand-600 hover:underline"
                    >
                      Details
                    </Link>
                    <button
                      onClick={() => handleReorder(order.id)}
                      className="flex items-center gap-1 text-xs text-steel-500 hover:text-brand-600 transition-colors"
                      title="Reorder"
                    >
                      <RefreshCw className="w-3.5 h-3.5" /> Reorder
                    </button>
                  </div>
                </div>
              ))}

            {!loadingOrders && !ordersData?.data?.length && (
              <div className="text-center py-10 text-steel-400 bg-white rounded-lg border border-steel-100">
                <ListOrdered className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No orders yet</p>
                <Link href="/parts" className="text-xs text-brand-600 hover:underline mt-1 block">
                  Browse parts →
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Saved lists */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-steel-900">Saved lists</h2>
            <Link href="/lists" className="text-xs text-brand-600 hover:underline">
              Manage
            </Link>
          </div>
          <div className="space-y-2">
            {listsData?.data?.map((list: any) => (
              <Link
                key={list.id}
                href={`/lists/${list.id}`}
                className="flex items-center gap-3 px-4 py-3 bg-white rounded-lg border border-steel-100 hover:border-brand-100 transition-colors"
              >
                <Star className={clsx("w-4 h-4 shrink-0", list.is_favorite ? "text-amber-400 fill-amber-400" : "text-steel-300")} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-steel-800 truncate">{list.name}</p>
                  <p className="text-xs text-steel-400">{list.item_count ?? 0} parts</p>
                </div>
                <ArrowRight className="w-4 h-4 text-steel-200" />
              </Link>
            )) ?? (
              <div className="text-center py-8 bg-white rounded-lg border border-steel-100 text-steel-400">
                <Star className="w-7 h-7 mx-auto mb-2 opacity-30" />
                <p className="text-xs">No saved lists</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
