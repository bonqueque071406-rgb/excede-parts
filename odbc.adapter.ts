"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { RefreshCw, ChevronRight, ListOrdered } from "lucide-react";
import { ordersApi } from "../../lib/api";
import { useCartStore } from "../../store/cart.store";
import { Skeleton } from "../../components/ui/Skeleton";
import toast from "react-hot-toast";
import { clsx } from "clsx";

const STATUS_STYLES: Record<string, string> = {
  draft:      "bg-steel-100 text-steel-500",
  submitted:  "bg-blue-50 text-blue-700",
  processing: "bg-amber-50 text-warning",
  ready:      "bg-green-50 text-success",
  delivered:  "bg-steel-100 text-steel-400",
  cancelled:  "bg-red-50 text-danger",
};

const STATUSES = ["all", "submitted", "processing", "ready", "delivered", "cancelled"];

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState("all");
  const addItem = useCartStore((s) => s.addItem);

  const { data, isLoading } = useQuery({
    queryKey: ["orders", statusFilter],
    queryFn: () => ordersApi.list(statusFilter !== "all" ? { status: statusFilter } : {}),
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
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-steel-900">Order history</h1>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1 mb-5 overflow-x-auto pb-1">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={clsx(
              "px-3 py-1.5 rounded-full text-xs font-medium capitalize whitespace-nowrap transition-colors",
              statusFilter === s
                ? "bg-brand-600 text-white"
                : "bg-white text-steel-600 border border-steel-200 hover:border-steel-300"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-lg" />)}
        </div>
      )}

      {!isLoading && !data?.data?.length && (
        <div className="text-center py-16 bg-white rounded-lg border border-steel-100">
          <ListOrdered className="w-10 h-10 mx-auto mb-3 text-steel-200" />
          <p className="font-medium text-steel-600">No orders found</p>
          <p className="text-sm text-steel-400 mt-1">
            {statusFilter !== "all" ? "Try a different filter" : "Place your first order to get started"}
          </p>
        </div>
      )}

      <div className="space-y-2">
        {data?.data?.map((order: any) => (
          <div
            key={order.id}
            className="bg-white rounded-lg border border-steel-100 hover:border-brand-100 transition-colors"
          >
            <div className="flex items-center gap-4 px-5 py-4">
              {/* Order info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-mono font-semibold text-steel-900">{order.order_number}</span>
                  <span className={clsx("text-xs px-2 py-0.5 rounded-full font-medium capitalize", STATUS_STYLES[order.status])}>
                    {order.status}
                  </span>
                  <span className="text-xs text-steel-400 capitalize">{order.fulfillment_type}</span>
                </div>
                <div className="flex items-center gap-4 mt-1 text-xs text-steel-400">
                  <span>{new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                  <span>·</span>
                  <span>{order.items?.length ?? 0} item{order.items?.length !== 1 ? "s" : ""}</span>
                  {order.excede_order_id && (
                    <>
                      <span>·</span>
                      <span>Excede #{order.excede_order_id}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Total */}
              <div className="text-right shrink-0">
                <p className="font-semibold text-steel-900">${parseFloat(order.total ?? 0).toFixed(2)}</p>
                <p className="text-xs text-steel-400">subtotal</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => handleReorder(order.id)}
                  className="flex items-center gap-1 text-xs text-steel-500 hover:text-brand-600 transition-colors font-medium"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reorder
                </button>
                <Link href={`/orders/${order.id}`} className="text-steel-300 hover:text-steel-500 transition-colors">
                  <ChevronRight className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Quick line item preview */}
            {order.items && (
              <div className="border-t border-steel-50 px-5 py-2.5 flex gap-4 overflow-x-auto">
                {order.items.slice(0, 4).map((item: any, i: number) => (
                  <span key={i} className="text-xs text-steel-400 whitespace-nowrap">
                    <span className="font-mono font-medium text-steel-600">{item.part_number}</span>
                    {" "}×{item.quantity}
                  </span>
                ))}
                {order.items.length > 4 && (
                  <span className="text-xs text-steel-400">+{order.items.length - 4} more</span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
