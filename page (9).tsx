"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Users, ShoppingBag, RefreshCw, AlertTriangle,
  CheckCircle, Clock, Activity, ChevronRight,
} from "lucide-react";
import { api } from "../../lib/api";
import { useAuthStore } from "../../store/auth.store";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { clsx } from "clsx";

export default function AdminPage() {
  const { user } = useAuthStore();
  const router = useRouter();
  const qc = useQueryClient();

  // Redirect non-admins
  if (user?.role === "customer") {
    router.replace("/dashboard");
    return null;
  }

  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn:  () => api.get("/api/admin/stats").then((r) => r.data),
    refetchInterval: 30_000,
  });

  const { data: orders, isLoading: loadingOrders } = useQuery({
    queryKey: ["admin-orders"],
    queryFn:  () => api.get("/api/admin/orders?limit=15").then((r) => r.data),
  });

  const { data: syncStatus, refetch: refetchSync } = useQuery({
    queryKey: ["sync-status"],
    queryFn:  () => api.get("/api/admin/sync/status").then((r) => r.data),
    refetchInterval: 15_000,
  });

  const triggerSync = useMutation({
    mutationFn: () => api.post("/api/admin/sync/trigger").then((r) => r.data),
    onSuccess: () => {
      toast.success("Sync triggered");
      setTimeout(() => refetchSync(), 2000);
    },
    onError: () => toast.error("Failed to trigger sync"),
  });

  const updateOrderStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.patch(`/api/admin/orders/${id}`, { status }).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-orders"] });
      toast.success("Order status updated");
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-steel-900">Admin portal</h1>
          <p className="text-sm text-steel-500 mt-1">System overview and management</p>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total customers", value: stats?.totalCustomers ?? "—", icon: Users, color: "text-brand-600 bg-brand-50" },
          { label: "Orders today",    value: stats?.ordersToday    ?? "—", icon: ShoppingBag, color: "text-success bg-green-50" },
          { label: "Pending orders",  value: stats?.pendingOrders  ?? "—", icon: Clock, color: "text-warning bg-amber-50" },
          { label: "Parts in catalog",value: stats?.totalParts     ?? "—", icon: Activity, color: "text-steel-600 bg-steel-100" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white rounded-lg border border-steel-100 p-4 flex items-center gap-4">
            <span className={clsx("p-2.5 rounded-lg", color)}>
              <Icon className="w-5 h-5" />
            </span>
            <div>
              <p className="text-2xl font-bold text-steel-900">{value}</p>
              <p className="text-xs text-steel-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Orders table */}
        <div className="md:col-span-2">
          <h2 className="font-semibold text-steel-900 mb-3">Recent orders</h2>
          <div className="bg-white rounded-lg border border-steel-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-steel-50 text-xs font-semibold text-steel-500 uppercase tracking-wide">
                  <th className="text-left px-4 py-2.5">Order #</th>
                  <th className="text-left px-4 py-2.5">Customer</th>
                  <th className="text-right px-4 py-2.5">Total</th>
                  <th className="text-center px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5" />
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-50">
                {orders?.data?.map((order: any) => (
                  <tr key={order.id} className="hover:bg-steel-50 transition-colors">
                    <td className="px-4 py-2.5 font-mono font-semibold text-steel-800">{order.order_number}</td>
                    <td className="px-4 py-2.5 text-steel-600 truncate max-w-[120px]">{order.customer_name}</td>
                    <td className="px-4 py-2.5 text-right font-medium">${parseFloat(order.total ?? 0).toFixed(2)}</td>
                    <td className="px-4 py-2.5 text-center">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus.mutate({ id: order.id, status: e.target.value })}
                        className="text-xs border border-steel-200 rounded px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-brand-400"
                      >
                        {["submitted","processing","ready","delivered","cancelled"].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-2.5">
                      <ChevronRight className="w-4 h-4 text-steel-300" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sync panel */}
        <div>
          <h2 className="font-semibold text-steel-900 mb-3">Inventory sync</h2>
          <div className="bg-white rounded-lg border border-steel-100 p-5">
            <div className="flex items-center gap-2 mb-4">
              {syncStatus?.lastStatus === "success" && <CheckCircle className="w-4 h-4 text-success" />}
              {syncStatus?.lastStatus === "error"   && <AlertTriangle className="w-4 h-4 text-danger" />}
              {syncStatus?.lastStatus === "running" && <RefreshCw className="w-4 h-4 text-brand-500 animate-spin" />}
              <span className={clsx(
                "text-sm font-medium",
                syncStatus?.lastStatus === "success" ? "text-success" :
                syncStatus?.lastStatus === "error"   ? "text-danger"  : "text-steel-600"
              )}>
                {syncStatus?.lastStatus ?? "idle"}
              </span>
            </div>

            {syncStatus?.lastSync && (
              <p className="text-xs text-steel-500 mb-1">
                Last sync: {new Date(syncStatus.lastSync).toLocaleString()}
              </p>
            )}
            {syncStatus?.lastPartCount != null && (
              <p className="text-xs text-steel-500 mb-4">
                {syncStatus.lastPartCount} parts updated
              </p>
            )}
            {syncStatus?.lastError && (
              <div className="text-xs text-danger bg-red-50 rounded p-2 mb-4 font-mono">
                {syncStatus.lastError}
              </div>
            )}

            <button
              onClick={() => triggerSync.mutate()}
              disabled={triggerSync.isPending || syncStatus?.lastStatus === "running"}
              className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium bg-brand-600 text-white rounded hover:bg-brand-700 disabled:opacity-60 transition-colors"
            >
              <RefreshCw className={clsx("w-4 h-4", triggerSync.isPending && "animate-spin")} />
              Trigger sync now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
