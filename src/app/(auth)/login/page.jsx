"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Authenticate with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({ 
        email: email.trim(), 
        password 
      });

      if (authError) throw authError;

      // 2. Fetch the Role from your 'profiles' table
      const { data: profile, error: roleError } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", authData.user.id)
        .single();

      if (roleError || !profile) {
        console.warn("No profile found, defaulting to /dashboard");
        window.location.replace("/dashboard");
        return;
      }

      // DEBUG: This will show in your browser F12 console
      console.log("SUCCESS: User role is:", profile.role);

      // 3. Forced Redirect: window.location.replace is more reliable than router.push
      // when you just deleted middleware and want to clear the browser state.
      const target = profile.role === "admin" ? "/admin" : "/dashboard";
      window.location.replace(target);

    } catch (error) {
      console.error("Login Error:", error.message);
      alert(error.message);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFDFF] p-6 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-60">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-100 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-100 rounded-full blur-[120px]"></div>
      </div>

      <div className="w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-slate-600 font-bold text-xs uppercase tracking-widest mb-8 transition-all group">
          <span className="group-hover:-translate-x-1 transition-transform">←</span> Back
        </Link>

        <div className="bg-white border border-slate-100 rounded-[2.5rem] shadow-2xl shadow-indigo-100/50 p-10 md:p-12 relative overflow-hidden">
          {/* Loading Overlay */}
          {loading && (
            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center">
               <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
               <p className="text-xs font-black uppercase tracking-widest text-indigo-600">Verifying...</p>
            </div>
          )}

          <div className="mb-10">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">Access <span className="text-indigo-600">Portal</span></h1>
            <p className="text-slate-400 font-medium mt-2">Sign in to manage your internships</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
              <input
                type="email" required placeholder="name@example.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Password</label>
              <input
                type="password" required placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-100/40 active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? "AUTHENTICATING..." : "Sign In →"}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-50 text-center">
            <Link href="/signup" className="text-slate-400 text-xs font-bold hover:text-indigo-600 transition-colors">
              Don't have an account? <span className="text-slate-900 underline underline-offset-4 decoration-indigo-200">Register Now</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}