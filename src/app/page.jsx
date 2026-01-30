"use client";

import React from "react";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  const testConnection = async () => {
    const { data, error } = await supabase.auth.getSession();
    console.log(data, error);
    alert("System Engine Online: Connection logged in console.");
  };

  return (
    <div className="min-h-screen bg-[#FDFDFF] selection:bg-indigo-100 selection:text-indigo-900">
      {/* --- NAVBAR: Restricted to Auth Actions only --- */}
      <nav className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-xl border-b border-slate-100 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-200">
              <span className="text-white font-bold text-xl">🎓</span>
            </div>
            <span className="text-2xl font-black tracking-tighter text-slate-900">
              IAMS <span className="text-indigo-600 italic">PORTAL</span>
            </span>
          </div>

          <div className="flex items-center gap-4 md:gap-8">
            <Link href="/login" className="text-slate-900 font-black text-xs uppercase tracking-widest hover:text-indigo-600 transition">
              Log in
            </Link>
            <Link 
              href="/signup" 
              className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-xl shadow-slate-200 hover:scale-105 active:scale-95"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <main className="relative pt-40 pb-20 px-6">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-full -z-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-indigo-100 rounded-full blur-[120px] opacity-60 animate-pulse"></div>
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-100 rounded-full blur-[120px] opacity-60"></div>
        </div>

        <div className="max-w-5xl mx-auto text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 bg-white border border-slate-100 px-4 py-2 rounded-full mb-8 shadow-sm">
            <span className="bg-indigo-600 text-white text-[10px] font-black px-2 py-0.5 rounded-md uppercase">Locked</span>
            <span className="text-xs font-bold text-slate-500 tracking-tight">Login required to access Internship Postings 🔐</span>
          </div>

          <h1 className="text-6xl md:text-8xl font-black text-slate-900 mb-8 tracking-tighter leading-[0.9]">
            The Future of <br />
            <span className="text-indigo-600 underline decoration-indigo-200 underline-offset-8">Career Growth</span>.
          </h1>

          <p className="text-xl md:text-2xl text-slate-500 mb-12 max-w-2xl leading-relaxed font-medium">
            Connect with premium roles and world-class talent. Sign in to your portal to start your journey.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-6 w-full max-w-lg mb-20">
            <Link 
              href="/login" 
              className="flex-1 px-10 py-5 bg-indigo-600 text-white rounded-[2rem] font-black text-lg hover:bg-slate-900 transition-all shadow-2xl shadow-indigo-200 hover:-translate-y-1 text-center"
            >
              Enter Portal
            </Link>
            <button 
              onClick={testConnection}
              className="flex-1 px-10 py-5 bg-white border border-slate-200 text-slate-900 rounded-[2rem] font-black text-lg hover:bg-slate-50 transition-all shadow-sm"
            >
              Ping System
            </button>
          </div>

          {/* Locked Dashboard Preview */}
          <div className="relative group w-full max-w-6xl opacity-50 grayscale-[50%]">
            <div className="absolute inset-0 z-10 flex items-center justify-center">
                <div className="bg-white/80 backdrop-blur-md p-6 rounded-3xl border border-slate-200 shadow-2xl transform rotate-[-2deg]">
                    <p className="text-slate-900 font-black text-sm uppercase tracking-[0.2em]">Authentication Required</p>
                </div>
            </div>
            
            <div className="relative bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl overflow-hidden blur-[2px]">
               <div className="flex items-center justify-between px-8 py-5 border-b border-slate-50 bg-slate-50/50">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                    <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                    <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                  </div>
                  <div className="bg-white border border-slate-100 px-6 py-1 rounded-lg text-[10px] font-bold text-slate-300 tracking-widest uppercase">
                    secure-session.iams
                  </div>
                  <div className="w-10"></div>
               </div>

               <div className="p-8 md:p-12 h-64 bg-slate-50/20">
                  {/* Blurred mock content */}
               </div>
            </div>
          </div>
        </div>
      </main>

      {/* --- FOOTER --- */}
      <footer className="py-20 bg-slate-900 text-white mt-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500 rounded-full blur-[150px] opacity-20 translate-x-1/2 -translate-y-1/2"></div>
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-black mb-4 tracking-tighter">Ready to start?</h2>
            <p className="text-slate-400 font-medium mb-8">Secure your spot in the ecosystem today.</p>
            <Link href="/signup" className="inline-block bg-white text-slate-900 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-400 hover:text-white transition-all">
              Create Account
            </Link>
          </div>
          <div className="text-slate-500 text-sm md:text-right font-medium">
            <p className="mb-2">© 2026 IAMS Portal.</p>
            <p>Authentication Required for Full Access.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}