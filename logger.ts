"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../../store/auth.store";
import { authApi } from "../../../lib/api";
import toast from "react-hot-toast";
import { Link2, ArrowLeft } from "lucide-react";
import Link from "next/link";

const schema = z.object({
  excedeCustomerId: z.string().min(1, "Customer ID required").trim(),
});
type FormData = z.infer<typeof schema>;

export default function LinkAccountPage() {
  const router = useRouter();
  const { user, setAuth, accessToken, refreshToken: rt } = useAuthStore();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit({ excedeCustomerId }: FormData) {
    try {
      const res = await authApi.linkExcede({ excedeCustomerId });
      // Update store with enriched user
      setAuth(
        {
          id:               res.user.id,
          email:            res.user.email,
          firstName:        res.user.first_name,
          lastName:         res.user.last_name,
          role:             res.user.role,
          excedeCustomerId: res.user.excede_customer_id,
          customerTier:     res.user.customer_tier,
        },
        accessToken!,
        rt!
      );
      toast.success("Excede account linked! Your pricing is now active.");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to link account");
    }
  }

  if (user?.excedeCustomerId) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <Link2 className="w-10 h-10 mx-auto mb-3 text-success" />
        <h2 className="text-lg font-semibold text-steel-900">Account linked</h2>
        <p className="text-sm text-steel-500 mt-1">
          Your Excede customer ID is <span className="font-mono font-semibold">{user.excedeCustomerId}</span>
        </p>
        <Link href="/dashboard" className="inline-flex items-center gap-1 mt-4 text-sm text-brand-600 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-steel-500 hover:text-steel-700 mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Dashboard
      </Link>

      <div className="bg-white rounded-xl border border-steel-100 shadow-card p-8">
        <div className="flex items-center gap-3 mb-6">
          <span className="p-2.5 bg-brand-50 rounded-lg">
            <Link2 className="w-5 h-5 text-brand-600" />
          </span>
          <div>
            <h1 className="text-lg font-semibold text-steel-900">Link Excede account</h1>
            <p className="text-xs text-steel-500">Unlock your customer-specific pricing</p>
          </div>
        </div>

        <div className="bg-steel-50 rounded-lg p-4 mb-6 text-sm text-steel-600">
          <p className="font-medium text-steel-800 mb-1">What is my Excede customer ID?</p>
          <p>Your customer ID can be found on any invoice or by contacting your account representative.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-steel-600 mb-1.5">Excede customer ID</label>
            <input
              {...register("excedeCustomerId")}
              placeholder="e.g. CUST-00123"
              className="w-full text-sm px-3 py-2 rounded border border-steel-200 focus:outline-none focus:ring-2 focus:ring-brand-400 font-mono"
            />
            {errors.excedeCustomerId && (
              <p className="text-xs text-danger mt-1">{errors.excedeCustomerId.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting}
            className="w-full py-2.5 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 disabled:opacity-60 transition-colors">
            {isSubmitting ? "Verifying…" : "Link account"}
          </button>
        </form>
      </div>
    </div>
  );
}
