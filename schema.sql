"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Wrench } from "lucide-react";
import { authApi } from "../../../lib/api";
import { useAuthStore } from "../../../store/auth.store";
import toast from "react-hot-toast";
import { clsx } from "clsx";

const schema = z.object({
  email:    z.string().email("Enter a valid email"),
  password: z.string().min(1, "Password required"),
});
type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/dashboard";
  const setAuth = useAuthStore((s) => s.setAuth);
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    try {
      const res = await authApi.login(data);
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
        res.accessToken,
        res.refreshToken
      );
      toast.success(`Welcome back, ${res.user.first_name}!`);
      router.push(redirect);
    } catch (err: any) {
      toast.error(err.message ?? "Login failed");
    }
  }

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center bg-steel-50 px-4">
      <div className="w-full max-w-sm">
        {/* Card */}
        <div className="bg-white rounded-xl border border-steel-100 shadow-card px-8 py-8">
          <div className="flex items-center gap-2 mb-6">
            <Wrench className="w-5 h-5 text-brand-500" />
            <span className="font-semibold text-steel-900">
              Excede<span className="text-brand-500">Parts</span>
            </span>
          </div>

          <h1 className="text-xl font-semibold text-steel-900 mb-1">Sign in</h1>
          <p className="text-sm text-steel-500 mb-6">Access your parts account</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-steel-600 mb-1.5">
                Email address
              </label>
              <input
                {...register("email")}
                type="email"
                autoComplete="email"
                placeholder="you@company.com"
                className={clsx(
                  "w-full text-sm px-3 py-2 rounded border focus:outline-none focus:ring-2 focus:ring-brand-400 transition-colors",
                  errors.email
                    ? "border-danger bg-red-50"
                    : "border-steel-200 bg-white"
                )}
              />
              {errors.email && <p className="text-xs text-danger mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-steel-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className={clsx(
                    "w-full text-sm px-3 py-2 pr-9 rounded border focus:outline-none focus:ring-2 focus:ring-brand-400 transition-colors",
                    errors.password ? "border-danger bg-red-50" : "border-steel-200 bg-white"
                  )}
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-steel-400 hover:text-steel-600"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-danger mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 bg-brand-600 text-white text-sm font-semibold rounded-lg hover:bg-brand-700 disabled:opacity-60 transition-colors mt-2"
            >
              {isSubmitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="text-xs text-center text-steel-500 mt-5">
            No account?{" "}
            <Link href="/auth/register" className="text-brand-600 hover:underline font-medium">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
