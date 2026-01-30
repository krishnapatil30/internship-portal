"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState({ jobs: 0, total: 0, pending: 0 });
  const [recentApps, setRecentApps] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  useEffect(() => { loadDashboardData(); }, []);

  const showNotification = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
  };

  const loadDashboardData = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return router.push("/login");

    const { count: jobs } = await supabase.from('internships').select('*', { count: 'exact', head: true }).eq('admin_id', session.user.id);
    const { data: apps } = await supabase.from('applications').select('status, internships!inner(admin_id)').eq('internships.admin_id', session.user.id);
    
    setStats({ 
      jobs: jobs || 0, 
      total: apps?.length || 0, 
      pending: apps?.filter(a => a.status === 'pending').length || 0 
    });

    const { data: recent } = await supabase.from("applications").select(`id, created_at, status, internships!inner ( title, admin_id ), profiles ( full_name )`).eq("internships.admin_id", session.user.id).neq("status", "rejected").order('created_at', { ascending: false }).limit(5);
    setRecentApps(recent || []);

    const { data: jobsList } = await supabase.from('internships').select('id, title, location, deadline').eq('admin_id', session.user.id).order('created_at', { ascending: false });
    setMyJobs(jobsList || []);
    setLoading(false);
  };

  const deleteJob = async (id) => {
    if (!confirm("Confirm permanent removal?")) return;
    const { error } = await supabase.from('internships').delete().eq('id', id);
    
    if (!error) {
      setMyJobs(myJobs.filter(j => j.id !== id));
      showNotification("Role deleted successfully", "error");
    } else {
      showNotification("Error deleting role", "error");
    }
  };

  const filteredJobs = myJobs.filter(job => 
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    job.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-8 md:p-12 relative overflow-x-hidden">
      
      {toast.show && (
        <div className={`fixed top-8 right-8 z-50 flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border animate-in slide-in-from-right-full duration-300 ${
          toast.type === "success" ? "bg-white border-emerald-100 text-emerald-600" : "bg-white border-rose-100 text-rose-600"
        }`}>
          <span className="text-xl">{toast.type === "success" ? "✅" : "⚠️"}</span>
          <p className="font-black uppercase text-[10px] tracking-widest">{toast.message}</p>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">System <span className="text-indigo-600">Overview.</span></h1>
            <div className="flex items-center gap-3 mt-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.2em]">Operational Status: Optimal</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            {/* Added Back Button */}
            <Link href="/admin" className="h-11 px-6 bg-white border border-slate-200 text-slate-500 rounded-2xl flex items-center justify-center text-[10px] font-black uppercase tracking-widest hover:border-indigo-600 hover:text-indigo-600 transition-all shadow-sm">
              ← Back
            </Link>
            
            <Link href="/admin/applicants" className="h-11 px-6 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-all shadow-lg shadow-indigo-100">
              Review Applicants
            </Link>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCard icon="🚀" label="Active Roles" value={stats.jobs} color="bg-indigo-600" />
          <StatCard icon="👥" label="Total Talent" value={stats.total} color="bg-emerald-500" />
          <Link href="/admin/applicants" className="group">
            <div className="bg-white p-8 rounded-[2.5rem] border-2 border-dashed border-amber-200 shadow-sm hover:border-amber-400 hover:shadow-xl transition-all flex items-center gap-6 h-full">
               <div className="h-14 w-14 bg-amber-400 text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg group-hover:rotate-6 transition-transform">⏳</div>
               <div>
                <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Unreviewed →</p>
                <p className="text-3xl font-black text-slate-900 leading-none">{stats.pending}</p>
              </div>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Recent Activity */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden h-fit">
            <div className="p-8 border-b border-slate-50 bg-slate-50/30 flex justify-between items-center">
                <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Live Activity</h3>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <table className="w-full text-left">
              <tbody className="divide-y divide-slate-50">
                {recentApps.length > 0 ? recentApps.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <p className="font-bold text-slate-800 text-sm">{app.profiles?.full_name}</p>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">{app.internships?.title}</p>
                    </td>
                    <td className="px-8 py-5 text-right font-black text-[9px] uppercase">
                      <span className="bg-amber-50 text-amber-600 px-2 py-1 rounded-md">{app.status}</span>
                    </td>
                  </tr>
                )) : (
                  <tr><td className="px-8 py-10 text-center text-slate-300 text-xs font-bold uppercase">No recent activity</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Active Postings */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden h-fit">
            <div className="p-8 border-b border-slate-50 bg-indigo-50/20">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">My Postings</h3>
                <Link href="/admin/post-internship" className="bg-slate-900 text-white font-black text-[9px] uppercase tracking-widest px-4 py-2 rounded-xl transition-all shadow-lg hover:bg-indigo-600">+ Add New</Link>
              </div>
              <input 
                type="text" 
                placeholder="Search roles..." 
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all font-medium"
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <table className="w-full text-left">
              <tbody className="divide-y divide-slate-50">
                {filteredJobs.length > 0 ? filteredJobs.map((job) => (
                  <tr key={job.id} className="group hover:bg-slate-50 transition-all">
                    <td className="px-8 py-6">
                      <p className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{job.title}</p>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mt-1">{job.location}</p>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex gap-4 justify-end">
                        <button onClick={() => router.push(`/admin/post-internship?edit=${job.id}`)} className="text-indigo-500 font-black text-[10px] uppercase hover:underline">Edit</button>
                        <button onClick={() => deleteJob(job.id)} className="text-rose-400 font-black text-[10px] uppercase hover:text-rose-600">Del</button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td className="px-8 py-10 text-center text-slate-300 text-xs font-bold uppercase">No matches found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group flex items-center gap-6">
      <div className={`h-14 w-14 ${color} text-white rounded-2xl flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 transition-transform`}>{icon}</div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-3xl font-black text-slate-900 leading-none">{value}</p>
      </div>
    </div>
  );
}