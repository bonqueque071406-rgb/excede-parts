"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle, ArrowLeft, Truck, Store,
  Clock, Package, RefreshCw,
} from "lucide-react";
import { ordersApi } from "../../../lib/api";
import { useCartStore } from "../../../store/cart.store";
import { Skeleton } from "../../../components/ui/Skeleton";
import toast from "react-hot-toast";
import { clsx } from "clsx";

const STATUS_STEPS = ["submitted", "processing", "ready", "delivered"];

const STATUS_STYLES: Record<string, { bg: string; text: string; icon: any }> = {
  submitted:  { bg: "bg-blue-50",   text: "text-blue-700",  icon: Clock },
  processing: { bg: "bg-amber-50",  text: "text-warning",   icon: Package },
  ready:      { bg: "bg-green-50",  text: "text-success",   icon: CheckCircle },
  delivered:  { bg: "bg-steel-100", text: "text-steel-500", icon: CheckCircle },
  cancelled:  { bg: "bg-red-50",    text: "text-danger",    icon: Clock },
};

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const justSubmitted = searchParams.get("submitted") === "true";
  const addItem = useCartStore((s) => s.addItem);

  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn:  () => ordersApi.get(id),
  });

  async function handleReorder() {
    try {
      const { items } = await ordersApi.reorder(id);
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

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-lg" />
        <Skeleton className="h-48 w-full rounded-lg" />
      </div>
    );
  }

  if (!order) return null;

  const statusInfo = STATUS_STYLES[order.status] ?? STATUS_STYLES.submitted;
  const StatusIcon = statusInfo.icon;
  const stepIndex = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      {/* Back link */}
      <Link href="/orders" className="inline-flex items-center gap-1.5 text-sm text-steel-500 hover:text-steel-700 mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Orders
      </Link>

      {/* Success banner */}
      {justSubmitted && (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-100 rounded-lg mb-6">
          <CheckCircle className="w-5 h-5 text-success shrink-0" />
          <div>
            <p className="font-medium text-steel-900 text-sm">Order submitted successfully</p>
            <p className="text-xs text-steel-500 mt-0.5">We'll process it and update the status below.</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-steel-900 font-mono">{order.order_number}</h1>
          <p className="text-sm text-steel-400 mt-0.5">
            Placed {new Date(order.created_at).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={handleReorder}
            className="flex items-center gap-1.5 text-sm text-steel-600 hover:text-brand-600 border border-steel-200 px-3 py-1.5 rounded-lg transition-colors">
            <RefreshCw className="w-3.5 h-3.5" /> Reorder
          </button>
          <span className={clsx("flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium capitalize", statusInfo.bg, statusInfo.text)}>
            <StatusIcon className="w-4 h-4" /> {order.status}
          </span>
        </div>
      </div>

      {/* Progress bar (for non-cancelled orders) */}
      {order.status !== "cancelled" && (
        <div className="bg-white rounded-lg border border-steel-100 p-5 mb-5">
          <div className="flex items-center">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className="flex items-center flex-1 last:flex-none">
                <div className={clsx(
                  "w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 transition-colors",
                  i <= stepIndex
                    ? "bg-brand-600 text-white"
                    : "bg-steel-100 text-steel-400"
                )}>
                  {i < stepIndex ? "✓" : i + 1}
                </div>
                <div className="ml-2 mr-4 flex-shrink-0">
                  <p className={clsx("text-xs font-medium capitalize", i <= stepIndex ? "text-steel-900" : "text-steel-400")}>
                    {step}
                  </p>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={clsx("flex-1 h-0.5 mr-4", i < stepIndex ? "bg-brand-600" : "bg-steel-100")} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Order details */}
      <div className="grid md:grid-cols-3 gap-5 mb-5">
        <div className="md:col-span-2 bg-white rounded-lg border border-steel-100 overflow-hidden">
          <div className="px-4 py-3 border-b border-steel-50 bg-steel-50">
            <p className="text-xs font-semibold text-steel-500 uppercase tracking-wide">Items</p>
          </div>
          <div className="divide-y divide-steel-50">
            {order.items?.map((item: any, i: number) => (
              <div key={i} className="flex items-center gap-4 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <p className="font-mono text-sm font-semibold text-steel-900">{item.part_number}</p>
                  <p className="text-xs text-steel-500 mt-0.5 truncate">{item.description}</p>
                  {item.warehouse && <p className="text-xs text-steel-400">Warehouse: {item.warehouse}</p>}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-medium text-steel-800">×{item.quantity}</p>
                  <p className="text-xs text-steel-400">${parseFloat(item.unit_price).toFixed(2)} ea</p>
                </div>
                <div className="text-right shrink-0 min-w-[60px]">
                  <p className="text-sm font-semibold text-steel-900">${parseFloat(item.line_total).toFixed(2)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-lg border border-steel-100 p-4">
            <p className="text-xs font-semibold text-steel-500 uppercase tracking-wide mb-3">Summary</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-steel-600">
                <span>Subtotal</span><span>${parseFloat(order.subtotal ?? 0).toFixed(2)}</span>
              </div>
              {order.tax > 0 && (
                <div className="flex justify-between text-steel-600">
                  <span>Tax</span><span>${parseFloat(order.tax).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-steel-900 pt-2 border-t border-steel-50">
                <span>Total</span><span>${parseFloat(order.total ?? 0).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-steel-100 p-4">
            <p className="text-xs font-semibold text-steel-500 uppercase tracking-wide mb-3">Fulfillment</p>
            <div className="flex items-center gap-2 text-sm text-steel-700">
              {order.fulfillment_type === "delivery"
                ? <><Truck className="w-4 h-4 text-brand-500" /> Delivery</>
                : <><Store className="w-4 h-4 text-brand-500" /> Pickup</>
              }
            </div>
            {order.excede_order_id && (
              <p className="text-xs text-steel-400 mt-2">Excede #{order.excede_order_id}</p>
            )}
            {order.notes && (
              <p className="text-xs text-steel-500 mt-2 italic">"{order.notes}"</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
