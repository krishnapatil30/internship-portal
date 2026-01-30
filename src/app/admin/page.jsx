"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";

export default function AdminGate() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ jobs: 0, applicants: 0 });

  useEffect(() => {
    const checkAdmin = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return router.push("/login");

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

      if (profile?.role !== "admin") {
        router.push("/dashboard"); 
      } else {
        setUser(session.user);
        await fetchStats(session.user.id);
        setLoading(false);
      }
    };
    checkAdmin();
  }, [router]);

  const fetchStats = async (adminId) => {
    const { count: jobCount } = await supabase
      .from("internships")
      .select("*", { count: 'exact', head: true })
      .eq("admin_id", adminId);

    const { count: appCount } = await supabase
      .from("applications")
      .select("*, internships!inner(*)", { count: 'exact', head: true })
      .eq("internships.admin_id", adminId);

    setStats({ jobs: jobCount || 0, applicants: appCount || 0 });
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-12 w-12 bg-indigo-600 rounded-2xl mb-4"></div>
        <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest">Verifying Identity</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans p-6 md:p-12 relative overflow-hidden">
      {/* Decorative Background Blur */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-[500px] h-[500px] bg-indigo-100 rounded-full blur-[120px] opacity-50"></div>
      
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Modern Header */}
        <header className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 bg-white shadow-xl shadow-indigo-100 rounded-2xl flex items-center justify-center text-xl border border-white">🛡️</div>
            <div>
              <h2 className="text-sm font-black uppercase tracking-tighter">Admin <span className="text-indigo-600">Console</span></h2>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">Version 2.0.4</p>
            </div>
          </div>
          <button 
            onClick={async () => { await supabase.auth.signOut(); router.push("/login"); }}
            className="bg-white text-rose-600 border border-slate-100 px-6 py-2.5 rounded-xl font-bold text-xs shadow-sm hover:shadow-md hover:bg-rose-50 transition-all"
          >
            Logout
          </button>
        </header>

        {/* Hero Section */}
        <div className="mb-12">
          <h1 className="text-5xl md:text-7xl font-black text-slate-900 mb-4 tracking-tighter">
            Central <span className="text-indigo-600">Hub.</span>
          </h1>
          <p className="text-slate-500 font-bold max-w-lg">{user?.email}</p>
        </div>

        {/* Main Action Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Post Internship Card */}
          <Link href="/admin/post-internship" className="group bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-indigo-100/40 transition-all duration-500 relative overflow-hidden">
             <div className="relative z-10">
                <div className="h-16 w-16 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center text-3xl mb-8 group-hover:scale-110 transition-transform duration-500">✍️</div>
                <h3 className="text-3xl font-black text-slate-900 mb-3 leading-none">Post Internship</h3>
                <p className="text-slate-500 font-medium mb-8">Deploy a new opening to the live market and start tracking talent.</p>
                <div className="inline-flex items-center gap-2 text-indigo-600 font-black text-xs uppercase tracking-[0.2em]">
                   Start Drafting <span className="group-hover:translate-x-2 transition-transform">→</span>
                </div>
             </div>
             {/* Decorative pattern */}
             <div className="absolute top-0 right-0 p-8 opacity-5">
                <div className="h-32 w-32 border-8 border-indigo-600 rounded-full"></div>
             </div>
          </Link>

          {/* Dashboard/Analytics Card */}
          <Link href="/admin/dashboard" className="group bg-slate-900 p-10 rounded-[3rem] shadow-2xl shadow-indigo-100/50 hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
             <div className="relative z-10">
                <div className="h-16 w-16 bg-white/10 text-white rounded-3xl flex items-center justify-center text-3xl mb-8 group-hover:scale-110 transition-transform duration-500">📊</div>
                <h3 className="text-3xl font-black text-white mb-3 leading-none">Pipeline Feed</h3>
                <p className="text-slate-400 font-medium mb-8">Analyze {stats.applicants} applicants across your {stats.jobs} active internship roles.</p>
                <div className="inline-flex items-center gap-2 text-white font-black text-xs uppercase tracking-[0.2em]">
                   Open Analytics <span className="group-hover:translate-x-2 transition-transform">→</span>
                </div>
             </div>
             {/* Glowing orb background */}
             <div className="absolute -bottom-20 -right-20 h-64 w-64 bg-indigo-600/30 blur-[80px] rounded-full"></div>
          </Link>

        </div>

        {/* Quick Stats Bar */}
        <div className="mt-12 bg-white/50 backdrop-blur-md border border-white p-8 rounded-[2.5rem] flex flex-wrap gap-12 items-center">
          <StatDisplay label="Active Listings" value={stats.jobs} />
          <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
          <StatDisplay label="Total Responses" value={stats.applicants} />
          <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
          <div className="flex items-center gap-3">
             <div className="h-3 w-3 bg-emerald-500 rounded-full animate-pulse shadow-lg shadow-emerald-200"></div>
             <span className="text-xs font-black uppercase tracking-widest text-slate-400">Database Live</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatDisplay({ label, value }) {
  return (
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{label}</p>
      <p className="text-3xl font-black text-slate-900 leading-none">{value}</p>
    </div>
  );
}